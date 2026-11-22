import type { IntroAction } from '@coding-coach/content';
import { ACTIONS_GIVE_UP_MS, SNAPSHOT_WAIT_MS } from './constants';

interface FrameMessage {
  __intro: string;
  [key: string]: unknown;
}

interface Snapshot {
  state: unknown;
  reads: { selector: string; found: boolean; visible: boolean; text: string }[];
}

type RunOutcome = { status: 'ok' | 'interrupted' | 'timeout'; missing: string[] };
type PressOutcome = 'tapped' | 'wrong_tap' | 'timeout' | 'interrupted';

/** The coach's line to the app frame when it acts on its own, outside the scripted steps: commands go in and
 *  each one waits for what the app reports back. `AppFrame` attaches it once the app has loaded and passes
 *  every message from the app through it. */
export class FrameBridge {
  private post: ((message: object) => void) | null = null;
  private listeners = new Set<(message: FrameMessage) => void>();
  private seq = 0;

  attach(post: (message: object) => void) {
    this.post = post;
    return () => {
      if (this.post === post) this.post = null;
    };
  }

  receive(message: FrameMessage) {
    this.listeners.forEach((listener) => listener(message));
  }

  on(listener: (message: FrameMessage) => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  send(message: object): boolean {
    if (!this.post) return false;
    this.post(message);
    return true;
  }

  /** Ends whatever the coach is waiting on (a run, the learner's press): the learner left the question. */
  interrupt() {
    this.receive({ __intro: 'cancel' });
  }

  point(selector: string | null, finger = false) {
    // The tour's cursor is left wherever its last step was; pointing elsewhere with it still there reads as two hands.
    if (selector) this.send({ __intro: 'hide' });
    this.send({ __coachCmd: true, type: 'point', selector, finger });
  }

  /** On the learner's turn, the element the app reports a press on as "tapped". */
  awaitPress(selector: string | null) {
    this.send({ __intro: 'await', selector });
  }

  snapshot(selectors: string[] = []): Promise<Snapshot | null> {
    const id = ++this.seq;
    return this.wait<Snapshot | null>(
      SNAPSHOT_WAIT_MS,
      null,
      (message, done) => {
        if (message.__intro === 'snapshot' && message.id === id) {
          done({ state: message.state, reads: (message.reads as Snapshot['reads']) ?? [] });
        }
      },
      { __intro: 'snapshot', id, selectors },
    );
  }

  /** Plays actions with the coach's cursor, from the screen as it is. A real press by the learner stops it. */
  run(actions: IntroAction[], speed: number): Promise<RunOutcome> {
    const key = `coach:${++this.seq}`;
    return this.wait<RunOutcome>(
      (ACTIONS_GIVE_UP_MS * 2) / speed,
      { status: 'timeout', missing: [] },
      (message, done) => {
        if (message.__intro === 'done' && message.key === key) {
          done({ status: 'ok', missing: (message.missing as string[]) ?? [] });
        }
        if (['touch', 'tapped', 'cancel'].includes(message.__intro)) {
          this.send({ __intro: 'stop' });
          done({ status: 'interrupted', missing: [] });
        }
      },
      { __intro: 'run', key, speed, actions },
    );
  }

  /** Waits for the learner to press `selector`. Pressing other things twice counts as not finding it. */
  waitForPress(selector: string, timeoutMs: number): Promise<PressOutcome> {
    let wrong = 0;
    this.awaitPress(selector);
    return this.wait<PressOutcome>(timeoutMs, 'timeout', (message, done) => {
      if (message.__intro === 'tapped') done('tapped');
      if (message.__intro === 'cancel') done('interrupted');
      if (message.__intro === 'touch' && ++wrong >= 2) done('wrong_tap');
    });
  }

  private wait<T>(
    timeoutMs: number,
    onTimeout: T,
    handle: (message: FrameMessage, done: (value: T) => void) => void,
    request?: object,
  ): Promise<T> {
    return new Promise((resolve) => {
      let settled = false;
      const done = (value: T) => {
        if (settled) return;
        settled = true;
        off();
        clearTimeout(timer);
        resolve(value);
      };
      const off = this.on((message) => handle(message, done));
      const timer = setTimeout(() => done(onTimeout), timeoutMs);
      if (request && !this.send(request)) done(onTimeout);
    });
  }
}
