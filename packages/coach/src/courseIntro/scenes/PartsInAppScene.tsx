import type { CSSProperties } from 'react';
import { AbsoluteFill } from 'remotion';
import { COURSE_PARTS, QUIZME_COLORS, QUIZME_SAMPLE } from '@coding-coach/content';
import { PartIcon } from './PartIcon';
import { rise, sceneText, useArrive, useBeatAge, type SceneProps } from './sceneMotion';
import { PART_CENTRES, Travelling, useTravel } from './Travelling';

// Beats: "clicked Generate" (front end), "On the back end" (back end), "The database saved" (database),
// "deployed" (deployment). The whole journey is drawn here, not played in the app beside it: a live app
// under a drawing hid the very button being talked about. Each part stands in the column it had in the four
// parts scene, so the learner finds it where they saw it first.

/** What each part does in QuizMe, in plain words. */
const LINES = [
  'Riya clicks Generate',
  'AI writes ten questions',
  'The questions are saved',
  'Her friend opens it, anywhere',
];
const QUESTIONS = 10;

/** How long the notes, the questions and the quiz take to travel, in frames. */
const TRAVEL = 30;
/** The row the dot travels along. */
const LINE_Y = 250;

// The scene is 1280 × 720: four columns, one per part, each a picture with its label under it.
const LAPTOP = { left: 30, top: 135, width: 260, height: 230 };
const SERVER = { left: 395, top: 150, width: 170, height: 200 };
// Drawn at its drawing's own size, so the cylinder isn't scaled off-centre from the badge on it.
const DATABASE = { left: 715, top: 150, width: 170, height: 200 };
const PHONE = { left: 1055, top: 126, width: 130, height: 240 };
const LABEL_TOP = 410;
const LABEL_WIDTH = 290;

const panel: CSSProperties = {
  position: 'absolute',
  borderRadius: 14,
  background: 'var(--color-paper)',
  border: '1px solid var(--color-line)',
  boxShadow: 'var(--shadow-panel)',
  overflow: 'hidden',
};
const bar = (width: number | string, height = 8, background: string = QUIZME_COLORS.line) =>
  ({ width, height, borderRadius: 999, background }) as const;

/** QuizMe's make screen on Riya's laptop: the title, her notes, and Generate, pressed on its word. */
function Laptop({ shown, press }: { shown: number; press: number }) {
  // The press: the button sinks and comes back, and a ring goes out from it.
  const sink = press > 0 && press < 1 ? Math.sin(press * Math.PI) : 0;
  return (
    <div style={{ ...panel, ...LAPTOP, ...rise(shown, 20) }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          height: 34,
          padding: '0 14px',
          background: 'var(--color-subtle)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} style={bar(9, 9)} />
        ))}
        <span style={{ marginLeft: 10, fontSize: 15, fontWeight: 700, color: QUIZME_COLORS.ink }}>
          quizme<span style={{ color: QUIZME_COLORS.accent }}>•</span>
        </span>
      </div>
      <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            padding: '7px 12px',
            borderRadius: 8,
            background: QUIZME_COLORS.bg,
            fontSize: 15,
            fontWeight: 600,
            color: QUIZME_COLORS.ink,
          }}
        >
          {QUIZME_SAMPLE.title}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: '4px 2px' }}>
          <span style={bar('92%')} />
          <span style={bar('80%')} />
          <span style={bar('86%')} />
          <span style={bar('54%')} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', position: 'relative' }}>
          <span
            style={{
              position: 'relative',
              padding: '8px 18px',
              borderRadius: 999,
              background: QUIZME_COLORS.ink,
              color: 'var(--color-paper)',
              fontSize: 15,
              fontWeight: 600,
              transform: `scale(${1 - sink * 0.08})`,
              boxShadow:
                press > 0 && press < 1
                  ? `0 0 0 ${4 + press * 10}px var(--color-coach-pale)`
                  : 'none',
            }}
          >
            Generate
          </span>
        </div>
      </div>
    </div>
  );
}

/** The back end: the server, where AI writes the questions one by one once the notes arrive. */
function Server({ shown, written }: { shown: number; written: number }) {
  return (
    <div style={{ ...panel, ...SERVER, padding: 16, ...rise(shown, 20) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span
          style={{
            padding: '3px 10px',
            borderRadius: 999,
            background: written > 0 ? 'var(--color-coach)' : 'var(--color-subtle)',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          AI
        </span>
        <span
          style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--color-secondary)' }}
        >
          {written}/{QUESTIONS}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px 12px' }}>
        {Array.from({ length: QUESTIONS }, (_, i) => (
          <span
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              opacity: i < written ? 1 : 0.25,
            }}
          >
            <span
              style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-muted)' }}
            >
              Q{i + 1}
            </span>
            <span style={bar('100%', 6, i < written ? 'var(--color-ink)' : 'var(--color-line)')} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** The database: a cylinder, marked saved once the questions reach it. */
function Database({ shown, saved }: { shown: number; saved: number }) {
  return (
    <div style={{ position: 'absolute', ...DATABASE, ...rise(shown, 20) }}>
      <svg width={DATABASE.width} height={DATABASE.height} viewBox="0 0 170 200" aria-hidden>
        <path
          d="M10 30V170A75 22 0 0 0 160 170V30"
          fill="var(--color-paper)"
          stroke="var(--color-line)"
          strokeWidth={2}
        />
        <ellipse
          cx={85}
          cy={30}
          rx={75}
          ry={22}
          fill="var(--color-paper)"
          stroke="var(--color-line)"
          strokeWidth={2}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          left: 15,
          top: 96,
          width: 140,
          padding: '6px 0',
          textAlign: 'center',
          borderRadius: 999,
          background: 'var(--color-coach-pale)',
          fontSize: 15,
          fontWeight: 600,
          opacity: saved,
          transform: `scale(${0.8 + saved * 0.2})`,
        }}
      >
        10 saved ✓
      </span>
    </div>
  );
}

/** A friend's phone with the quiz open on it: the first question and its four answers. */
function Phone({ shown, opened }: { shown: number; opened: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        ...PHONE,
        borderRadius: 26,
        border: `6px solid ${QUIZME_COLORS.ink}`,
        background: 'var(--color-paper)',
        boxShadow: 'var(--shadow-panel)',
        padding: '18px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        ...rise(shown, 24),
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 700, color: QUIZME_COLORS.ink }}>
        quizme<span style={{ color: QUIZME_COLORS.accent }}>•</span>
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, opacity: opened }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: QUIZME_COLORS.muted }}>
          1 of 10
        </span>
        <span style={bar('94%', 8, QUIZME_COLORS.ink)} />
        <span style={bar('70%', 8, QUIZME_COLORS.ink)} />
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              height: 22,
              borderRadius: 8,
              border: `1px solid ${QUIZME_COLORS.line}`,
              background: i === 1 && opened > 0.9 ? QUIZME_COLORS.accent : 'transparent',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** A part's label under its picture: dim until its word, gold-edged once it is named. */
function Label({ index, lit }: { index: number; lit: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: PART_CENTRES[index] - LABEL_WIDTH / 2,
        top: LABEL_TOP,
        width: LABEL_WIDTH,
        padding: '12px 14px',
        borderRadius: 14,
        textAlign: 'center',
        background: 'var(--color-paper)',
        border: `2px solid ${lit > 0.5 ? 'var(--color-coach)' : 'var(--color-line)'}`,
        opacity: 0.3 + lit * 0.7,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 34,
            height: 34,
            borderRadius: 999,
            background: lit > 0.5 ? 'var(--color-ink)' : 'var(--color-subtle)',
            color: lit > 0.5 ? 'var(--color-paper)' : 'var(--color-muted)',
          }}
        >
          <PartIcon index={index} size={19} />
        </span>
        {COURSE_PARTS[index].name}
      </div>
      <div style={{ marginTop: 4, fontSize: 18, color: 'var(--color-secondary)' }}>
        {LINES[index]}
      </div>
    </div>
  );
}

/** Riya's quiz followed through the four parts of QuizMe: she clicks Generate, her notes go to the back end,
 *  AI writes the questions, they are saved, and her friend opens the quiz on a phone over the internet. */
export function PartsInAppScene({ beats }: SceneProps) {
  const title = useArrive(beats, -1);
  const laptop = useArrive(beats, -1, 6);
  const tapped = useTravel(beats, 0, TRAVEL);
  const front = useArrive(beats, 0);
  const back = useArrive(beats, 1);
  const notes = useTravel(beats, 1, TRAVEL);
  const writing = useBeatAge(beats, 1);
  const data = useArrive(beats, 2);
  const save = useTravel(beats, 2, TRAVEL);
  const saved = useArrive(beats, 2, TRAVEL);
  const deployed = useArrive(beats, 3);
  const link = useTravel(beats, 3, TRAVEL, 10);
  const opened = useArrive(beats, 3, TRAVEL + 10);

  // The questions appear one every few frames once the notes have reached the server.
  const written =
    writing === null ? 0 : Math.max(0, Math.min(QUESTIONS, Math.floor((writing - TRAVEL) / 4)));

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 40,
          fontWeight: 700,
          ...rise(title),
        }}
      >
        The four parts in QuizMe
      </div>

      <Laptop shown={laptop} press={tapped} />
      <Server shown={back} written={written} />
      <Database shown={data} saved={saved} />
      <Phone shown={deployed} opened={opened} />

      {/* The quiz's address on the internet, over the phone that opens it. */}
      <span
        style={{
          position: 'absolute',
          left: PART_CENTRES[3] - 95,
          top: PHONE.top - 50,
          width: 190,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: '6px 0',
          borderRadius: 999,
          background: 'var(--color-paper)',
          border: '1px solid var(--color-coach)',
          fontFamily: 'var(--font-mono)',
          fontSize: 16,
          ...rise(deployed, 10),
        }}
      >
        <PartIcon index={3} size={16} />
        quizme.app
      </span>

      <Travelling
        from={LAPTOP.left + LAPTOP.width}
        to={SERVER.left}
        y={LINE_Y}
        p={notes}
        word="notes"
      />
      <Travelling
        from={SERVER.left + SERVER.width}
        to={DATABASE.left}
        y={LINE_Y}
        p={save}
        word="10 questions"
      />
      <Travelling
        from={DATABASE.left + DATABASE.width}
        to={PHONE.left}
        y={LINE_Y}
        p={link}
        word="the quiz"
      />

      {[front, back, data, deployed].map((lit, i) => (
        <Label key={COURSE_PARTS[i].name} index={i} lit={lit} />
      ))}
    </AbsoluteFill>
  );
}
