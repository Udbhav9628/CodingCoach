// Generates the coach's voice for every lesson's tour, the course intro, and the landing page walkthrough's captions.
//
//   node scripts/tour-voice.mjs          only clips whose text changed
//   node scripts/tour-voice.mjs --all    everything
//   add --only <part> to either to make one part's clips: intro, landing, or a lesson's topic id (html-1-tags)
//
// For each line: OpenAI TTS → public/audio/tour/<clip>.mp3, then Whisper
// with word timestamps, so each cue fires on the word it names. Results go to
// public/audio/tour/manifest.json, which the player reads.

import { createJiti } from 'jiti';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const MODEL = 'gpt-4o-mini-tts';
const VOICE = 'marin';
// The learners read English as a second language, so clarity and pace come before expression.
const INSTRUCTIONS =
  'You are a warm, patient coding mentor sitting next to a complete beginner, talking them through the screen. ' +
  'Many listeners speak English as a second language: speak slightly slower than normal, pronounce every word ' +
  'clearly, and leave a short pause after each sentence. Sound encouraging and calm, never excited or salesy. ' +
  'Talk naturally, like a friend explaining, never like someone reading a script. ' +
  'Spell out letters like "H T M L" and "D B M S" clearly, and say code signs plainly.';

const root = process.cwd();
const outDir = path.join(root, 'public/audio/tour');
const manifestPath = path.join(outDir, 'manifest.json');
const all = process.argv.includes('--all');
const onlyAt = process.argv.indexOf('--only');
const only = onlyAt >= 0 ? process.argv[onlyAt + 1] : null;
const wants = (part) => !only || only === part;

const env = readFileSync(path.join(root, '.env.local'), 'utf8');
const key = env.match(/^LLM_KEY="?([^"\n]+)"?/m)?.[1];
if (!key) throw new Error('LLM_KEY missing from .env.local');

const jiti = createJiti(import.meta.url);
const { playableTopics, COURSE_INTRO_STEPS, COURSE_INTRO_LESSON_STEPS } =
  await jiti.import('@coding-coach/content');

const clips = [];
const addTourStep = (step) => {
  clips.push({
    id: step.id,
    voice: step.voice,
    cues: (step.cues ?? []).map((c) => c.word),
  });
  const a = step.await;
  if (a) {
    clips.push({ id: `${step.id}.nudge`, voice: a.nudge.voice, cues: [] });
    if (a.nudge2) clips.push({ id: `${step.id}.nudge2`, voice: a.nudge2.voice, cues: [] });
    clips.push({ id: `${step.id}.success`, voice: a.success.voice, cues: [] });
    if (a.wrong) clips.push({ id: `${step.id}.wrong`, voice: a.wrong.voice, cues: [] });
  }
};
for (const topic of playableTopics.filter((t) => wants(t.id))) {
  for (const task of topic.exercises ?? [])
    (task.appProject?.tour?.steps ?? []).forEach(addTourStep);
}

// The course intro that plays before lesson 1: its stage, then its part on the lesson screen, which plays
// like a tour.
if (wants('intro')) {
  for (const step of COURSE_INTRO_STEPS) {
    clips.push({ id: step.id, voice: step.voice, cues: [] });
  }
  COURSE_INTRO_LESSON_STEPS.forEach(addTourStep);
}

// The landing page walkthrough's captions, played when a visitor turns sound on.
if (wants('landing')) {
  const { HERO_CAPTIONS } = await jiti.import(path.join(root, 'app/_landing/heroWalkthrough.ts'));
  for (const [id, voice] of Object.entries(HERO_CAPTIONS)) {
    clips.push({ id: `hero-${id}`, voice, cues: [] });
  }
}

if (only && !clips.length) throw new Error(`--only ${only}: no such part`);

mkdirSync(outDir, { recursive: true });
const manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, 'utf8'))
  : { clips: {} };
const hashOf = (c) =>
  createHash('sha1')
    .update(`${MODEL}|${VOICE}|${INSTRUCTIONS}|${c.voice}|${c.cues.join('|')}`)
    .digest('hex');

const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

function cueTimes(words, voice, cues, duration) {
  let from = 0;
  return cues.map((cue) => {
    const want = cue.split(/\s+/).map(norm).filter(Boolean);
    for (let i = from; i <= words.length - want.length; i++) {
      if (want.every((w, k) => norm(words[i + k].word) === w)) {
        from = i + want.length;
        return words[i].start;
      }
    }
    // Not heard verbatim: estimate from where it sits in the text.
    const at = voice.toLowerCase().indexOf(cue.toLowerCase());
    return at < 0 ? duration * 0.7 : (at / voice.length) * duration;
  });
}

for (const clip of clips) {
  const hash = hashOf(clip);
  const file = `${clip.id}.mp3`;
  if (!all && manifest.clips[clip.id]?.hash === hash && existsSync(path.join(outDir, file)))
    continue;

  const tts = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      voice: VOICE,
      input: clip.voice,
      instructions: INSTRUCTIONS,
      response_format: 'mp3',
    }),
  });
  if (!tts.ok) throw new Error(`TTS ${clip.id}: ${tts.status} ${await tts.text()}`);
  const audio = Buffer.from(await tts.arrayBuffer());
  writeFileSync(path.join(outDir, file), audio);

  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/mpeg' }), file);
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  const stt = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  if (!stt.ok) throw new Error(`Whisper ${clip.id}: ${stt.status} ${await stt.text()}`);
  const t = await stt.json();
  const duration = t.duration ?? 0;

  manifest.clips[clip.id] = {
    file,
    hash,
    duration: Math.round(duration * 100) / 100,
    cues: cueTimes(t.words ?? [], clip.voice, clip.cues, duration).map(
      (x) => Math.round(x * 100) / 100,
    ),
  };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}
