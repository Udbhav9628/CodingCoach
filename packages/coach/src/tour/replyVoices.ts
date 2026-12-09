import { fetchSpeech } from '@coding-coach/ai';
import { holdFor } from './holdFor';
import { REPLY_REBUFFER_S, REPLY_VOICE_IDLE_MS, REPLY_VOICE_START_MS } from '../constants';

// The voice of one coach reply. Each step's line is asked for the moment the step arrives, and streams in as
// mp3, so the first words play while the rest is still being made and later steps are ready before they are
// needed. What arrived is kept, so a pause, or "Show me again", plays it without asking again.

const MIME = 'audio/mpeg';

interface Voice {
  text: string;
  sig: string;
  chunks: Uint8Array[];
  /** Asked for. */
  started: boolean;
  /** Nothing more will arrive. */
  done: boolean;
  /** It stopped arriving before the end (failed, cut off, or went quiet): what arrived is all there is. */
  broken: boolean;
  listeners: Set<() => void>;
}

export interface VoiceHandlers {
  /** The line is being said, or read silently: its caption shows now. */
  onStart: () => void;
  /** The voice is waiting for sound to arrive, before it starts or partway through. */
  onLoading: (loading: boolean) => void;
  onEnd: () => void;
  /** The browser refused to play sound: the line is read silently, the tour mutes, and the learner is told. */
  onBlocked: () => void;
  /** The voice failed: it never came (`missing`) or stopped partway (`cut`). The line is still read silently,
   *  and the learner is told, so it never fails without a word. */
  onLost: (how: 'missing' | 'cut') => void;
}

export interface VoicePlayback {
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setMuted: (muted: boolean) => void;
}

// Muted in the strip: a step's voice isn't asked for at all, unless sound comes back on before it plays.
let muted = false;
export function setReplyVoiceMuted(value: boolean) {
  muted = value;
}

export class ReplyVoices {
  private readonly voices = new Map<string, Voice>();
  private readonly controller = new AbortController();
  /** One element for the whole reply, made in the click that asked, which is what lets it play sound. */
  private readonly audio = typeof Audio === 'undefined' ? null : new Audio();

  /** A step has arrived: its voice is asked for now, unless the coach is muted. */
  add(id: string, text: string, sig: string) {
    const voice: Voice = {
      text,
      sig,
      chunks: [],
      started: false,
      done: false,
      broken: false,
      listeners: new Set(),
    };
    this.voices.set(id, voice);
    if (!muted) this.load(voice);
  }

  /** The reply is over or replaced: anything still arriving stops. What arrived stays. */
  abort() {
    this.controller.abort();
  }

  private load(voice: Voice) {
    if (voice.started) return;
    voice.started = true;
    const own = new AbortController();
    const signal = AbortSignal.any([this.controller.signal, own.signal]);
    const changed = () => voice.listeners.forEach((l) => l());
    let idle: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(idle);
      idle = setTimeout(() => own.abort(), REPLY_VOICE_IDLE_MS);
    };
    void (async () => {
      wait();
      const body = await fetchSpeech(voice.text, voice.sig, signal);
      if (!body) voice.broken = true;
      else {
        const reader = body.getReader();
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            wait();
            voice.chunks.push(value);
            changed();
          }
        } catch {
          // Cut off or gone quiet: what arrived is played, and the learner is told the rest is missing.
          voice.broken = true;
        }
      }
      clearTimeout(idle);
      voice.done = true;
      changed();
    })();
  }

  /** Says a step's line. A step whose voice can't be had (none asked for, it failed, sound is blocked) is
   *  read silently, at reading pace. */
  play(id: string, h: VoiceHandlers): VoicePlayback {
    const voice = this.voices.get(id);
    const audio = this.audio;
    if (!voice || !audio) {
      if (voice) h.onLost('missing');
      return silent(holdFor(voice?.text ?? ''), h);
    }
    if (!muted) this.load(voice);

    let stopped = false;
    let begun = false;
    let paused = false;
    let rebuffering = false;
    let fallback: VoicePlayback | null = null;
    const events = new AbortController();
    const on = (type: string, fn: () => void) =>
      audio.addEventListener(type, fn, { signal: events.signal });

    let url = '';
    let source: SourceBuffer | null = null;
    let media: MediaSource | null = null;
    let appended = 0;

    const cleanUp = () => {
      clearTimeout(startTimer);
      events.abort();
      voice.listeners.delete(arrived);
      audio.pause();
      audio.removeAttribute('src');
      if (url) URL.revokeObjectURL(url);
    };
    /** No voice, or no more of it: the line, or what is left of it, is read silently. */
    const toSilent = (ms: number) => {
      if (stopped || fallback) return;
      cleanUp();
      h.onLoading(false);
      fallback = silent(ms, h);
      if (paused) fallback.pause();
    };
    const missing = () => {
      if (stopped || fallback) return;
      h.onLost('missing');
      toSilent(holdFor(voice.text));
    };
    /** Played what arrived, but it stopped partway: what is left is read silently, for about as long as it
     *  would have taken to say. */
    const cut = () => {
      if (stopped || fallback) return;
      h.onLost('cut');
      toSilent(Math.max(0, holdFor(voice.text) - audio.currentTime * 1000));
    };
    const startTimer = setTimeout(() => {
      if (!begun) missing();
    }, REPLY_VOICE_START_MS);

    const ahead = () => {
      const b = audio.buffered;
      return b.length ? b.end(b.length - 1) - audio.currentTime : 0;
    };
    const tryPlay = () => {
      if (stopped || paused || fallback) return;
      audio.play().catch((err: DOMException) => {
        if (stopped || fallback) return;
        if (err?.name === 'NotAllowedError') {
          h.onBlocked();
          toSilent(holdFor(voice.text));
        }
        // Anything else (a pause or a new source cut it short) is not a failure.
      });
    };
    /** Sound arrived: feed it in, start once there is some, and go on after a stall once there is enough. */
    const pump = () => {
      if (stopped || fallback) return;
      if (media) {
        if (!source || source.updating || media.readyState !== 'open') return;
        if (appended < voice.chunks.length) {
          const pending = voice.chunks.slice(appended);
          appended = voice.chunks.length;
          source.appendBuffer(join(pending));
          return;
        }
        if (voice.done) {
          if (!appended) return missing();
          media.endOfStream();
        }
      } else if (voice.done && !url) {
        // No streaming playback in this browser: the whole line, once it is all here.
        if (!voice.chunks.length) return missing();
        url = URL.createObjectURL(new Blob(voice.chunks as BlobPart[], { type: MIME }));
        audio.src = url;
      }
      if (!begun) {
        if (audio.buffered.length) tryPlay();
      } else if (rebuffering && (ahead() >= REPLY_REBUFFER_S || voice.done)) {
        rebuffering = false;
        h.onLoading(false);
        tryPlay();
      }
    };
    const arrived = () => pump();
    voice.listeners.add(arrived);

    on('playing', () => {
      if (!begun) {
        begun = true;
        clearTimeout(startTimer);
        h.onLoading(false);
        h.onStart();
      }
    });
    // Ran out of sound partway through: hold still, like a video, until enough has arrived.
    on('waiting', () => {
      if (!begun || stopped || voice.done) return;
      rebuffering = true;
      h.onLoading(true);
      audio.pause();
    });
    on('ended', () => {
      if (stopped) return;
      if (voice.broken) return cut();
      cleanUp();
      h.onEnd();
    });
    on('error', () => (begun ? cut() : missing()));

    audio.muted = muted;
    h.onLoading(true);
    if (typeof MediaSource !== 'undefined' && MediaSource.isTypeSupported(MIME)) {
      media = new MediaSource();
      url = URL.createObjectURL(media);
      media.addEventListener(
        'sourceopen',
        () => {
          if (stopped || !media) return;
          source = media.addSourceBuffer(MIME);
          source.addEventListener('updateend', pump);
          pump();
        },
        { once: true, signal: events.signal },
      );
      audio.src = url;
    } else pump();

    return {
      pause: () => {
        paused = true;
        if (fallback) fallback.pause();
        else audio.pause();
      },
      resume: () => {
        paused = false;
        if (fallback) fallback.resume();
        else if (!rebuffering && (begun || audio.buffered.length)) tryPlay();
      },
      stop: () => {
        if (fallback) fallback.stop();
        stopped = true;
        cleanUp();
      },
      setMuted: (value) => {
        audio.muted = value;
      },
    };
  }
}

const join = (chunks: Uint8Array[]) => {
  if (chunks.length === 1) return chunks[0] as BufferSource;
  const all = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  return all;
};

/** The line read silently: its caption shows for `ms`, about as long as it would take to say. */
function silent(ms: number, h: VoiceHandlers): VoicePlayback {
  let left = ms;
  let since = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined = setTimeout(h.onEnd, left);
  h.onLoading(false);
  h.onStart();
  return {
    pause: () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = undefined;
      left -= performance.now() - since;
    },
    resume: () => {
      if (timer) return;
      since = performance.now();
      timer = setTimeout(h.onEnd, Math.max(0, left));
    },
    stop: () => clearTimeout(timer),
    setMuted: () => {},
  };
}
