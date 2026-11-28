import { AbsoluteFill, interpolate } from 'remotion';
import { COURSE_PARTS } from '@coding-coach/content';
import { PartIcon } from './PartIcons';
import { rise, sceneText, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "One:" the browser lights up (front end), "Two:" a server takes the request (back end), "Three:" the
// database saves it, "Four:" a cloud puts the app online (deployment), each part's label with its picture.
// Then the promise is the picture: at "Learn these four" the diagram steps back, and each kind of app lands on
// its own word ("A food order", "A booking", "A chat", "your own idea"), every one built from the same four.
// The voice is the clock: each picture moves on the word that names it.

/** The apps the four parts make, with a drawing each (stroked in the current colour). The last is theirs. */
const APPS = [
  {
    name: 'Food order app',
    icon: (
      <>
        <path d="M3 11h18a9 9 0 0 1-18 0z" />
        <path d="M8 7.5c0-1.5 1-2 1-3.5M12 7.5c0-1.5 1-2 1-3.5M16 7.5c0-1.5 1-2 1-3.5" />
      </>
    ),
  },
  {
    name: 'Booking app',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
      </>
    ),
  },
  { name: 'Chat app', icon: <path d="M4 5h16v11H9l-5 4z" /> },
  {
    name: 'Your own idea',
    icon: (
      <>
        <path d="M9 18h6M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" />
      </>
    ),
  },
];
const TILE = { width: 250, height: 196, gap: 24, top: 404 };
/** How long a request or a save takes to travel, in frames. */
const TRAVEL = 36;

// The scene is 1280 × 720. The cloud is the hosting around the app, not a step in it. The browser, server and
// database sit in the cloud, one under each label.
const CLOUD = { left: 60, top: 120, width: 1160, height: 430 };
const BROWSER = { left: 70, top: 232, width: 320, height: 180 };
const SERVER = { left: 565, top: 232, width: 150, height: 180 };
const DATABASE = { left: 960, top: 222, width: 180, height: 200 };
/** The row the requests travel along: the middle of the server and the database. */
const LINE_Y = 322;
const LABEL_WIDTH = 300;
const LABEL_TOP = 430;
const labelLeft = (centre: number) => centre - LABEL_WIDTH / 2;

/** 0 to 1 as a request or a save moves from one thing to the next. */
function useTravel(beats: number[], i: number): number {
  const age = useBeatAge(beats, i);
  if (age === null) return 0;
  return interpolate(age, [0, TRAVEL], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/** A small dot on the line between two things, with the word for what it carries above it. */
function Travelling({ from, to, p, word }: { from: number; to: number; p: number; word: string }) {
  if (p <= 0 || p >= 1) return null;
  const x = from + (to - from) * p;
  return (
    <>
      <span
        style={{
          position: 'absolute',
          left: x - 8,
          top: LINE_Y - 8,
          width: 16,
          height: 16,
          borderRadius: 999,
          background: 'var(--color-coach)',
          boxShadow: '0 0 0 5px var(--color-coach-pale)',
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: x - 60,
          top: LINE_Y - 44,
          width: 120,
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 15,
          color: 'var(--color-secondary)',
        }}
      >
        {word}
      </span>
    </>
  );
}

/** One part's label: its number, its name, what it does, and the tools it uses. */
function PartLabel({
  index,
  progress,
  left,
  top,
  width = LABEL_WIDTH,
  boxed = false,
}: {
  index: number;
  progress: number;
  left: number;
  top: number;
  width?: number;
  boxed?: boolean;
}) {
  const part = COURSE_PARTS[index];
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        textAlign: 'center',
        padding: boxed ? '12px 18px' : 0,
        borderRadius: 14,
        background: boxed ? 'var(--color-paper)' : 'transparent',
        border: boxed ? '1px solid var(--color-line)' : 'none',
        boxShadow: boxed ? 'var(--shadow-panel)' : 'none',
        ...rise(progress, 16),
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          fontSize: 26,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 36,
            height: 36,
            borderRadius: 999,
            background: 'var(--color-ink)',
            color: 'var(--color-paper)',
          }}
        >
          <PartIcon index={index} size={20} />
        </span>
        {part.name}
      </div>
      <div style={{ marginTop: 4, fontSize: 19, color: 'var(--color-secondary)' }}>{part.what}</div>
      <div
        style={{
          marginTop: 8,
          fontFamily: 'var(--font-mono)',
          fontSize: 16,
          color: 'var(--color-ink)',
        }}
      >
        {part.tools.join(' · ')}
      </div>
    </div>
  );
}

/** A wireframe of a web page, so the browser reads as a website before any label says so. */
function PageSketch() {
  const block = { background: 'var(--color-subtle)', borderRadius: 6 } as const;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 18 }}>
      <div style={{ ...block, height: 12, width: '40%' }} />
      <div style={{ ...block, height: 26, width: '78%', background: 'var(--color-line)' }} />
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ ...block, height: 70, flex: 1 }} />
        <div style={{ ...block, height: 70, flex: 1 }} />
      </div>
    </div>
  );
}

/** One kind of app the four parts make: its drawing and name, and the four parts it is built from. Theirs, the
 *  last, is marked in the coach's gold and stands a little taller. */
function AppTile({ app, p, mine }: { app: (typeof APPS)[number]; p: number; mine: boolean }) {
  return (
    <div
      style={{
        width: TILE.width,
        height: TILE.height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        borderRadius: 20,
        background: mine ? 'var(--color-butter-pale)' : 'var(--color-paper)',
        border: `${mine ? 3 : 1}px solid ${mine ? 'var(--color-coach)' : 'var(--color-line)'}`,
        boxShadow: 'var(--shadow-panel)',
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px) scale(${(mine ? 1.06 : 1) * (0.85 + p * 0.15)})`,
      }}
    >
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          width: 68,
          height: 68,
          borderRadius: 999,
          background: 'var(--color-ink)',
          color: 'var(--color-paper)',
        }}
      >
        <svg
          width={34}
          height={34}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          {app.icon}
        </svg>
      </span>
      <span style={{ fontSize: 26, fontWeight: 700 }}>{app.name}</span>
      {/* Built from the same four parts. */}
      <span style={{ display: 'flex', gap: 8, color: 'var(--color-muted)' }}>
        {COURSE_PARTS.map((part, i) => (
          <PartIcon key={part.name} index={i} size={18} />
        ))}
      </span>
    </div>
  );
}

/** The four parts of every web app, drawn one by one as the coach names them. */
export function FourPartsScene({ beats }: SceneProps) {
  const title = useArrive(beats, -1);
  const browser = useArrive(beats, -1, 6);
  const frontEnd = useArrive(beats, 0);
  const server = useArrive(beats, 1);
  const request = useTravel(beats, 1);
  const database = useArrive(beats, 2);
  const save = useTravel(beats, 2);
  const saved = useArrive(beats, 2, TRAVEL);
  const cloud = useArrive(beats, 3);
  const online = useArrive(beats, 3, 10);
  const named = [
    useArrive(beats, 0, 8),
    useArrive(beats, 1, 8),
    useArrive(beats, 2, 8),
    useArrive(beats, 3, 8),
  ];
  // The promise: the diagram steps back and up, and the apps take the stage.
  const promise = useArrive(beats, 4);
  const apps = [useArrive(beats, 5), useArrive(beats, 6), useArrive(beats, 7), useArrive(beats, 8)];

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
          ...rise(title * (1 - promise)),
        }}
      >
        Every web app has four parts
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '640px 90px',
          transform: `translateY(${-promise * 44}px) scale(${1 - promise * 0.42})`,
          opacity: 1 - promise * 0.3,
        }}
      >
        {/* The hosting around everything: it appears as the app goes online. */}
        <div
          style={{
            position: 'absolute',
            left: CLOUD.left,
            top: CLOUD.top,
            width: CLOUD.width,
            height: CLOUD.height,
            borderRadius: 90,
            border: '2px dashed var(--color-line)',
            opacity: cloud,
            transform: `scale(${0.97 + cloud * 0.03})`,
          }}
        />

        {/* The front end: the browser, with the website on it. */}
        <div
          style={{
            position: 'absolute',
            left: BROWSER.left - 6,
            top: BROWSER.top - 6,
            width: BROWSER.width + 12,
            height: BROWSER.height + 12,
            borderRadius: 18,
            border: '3px solid var(--color-coach)',
            boxShadow: '0 0 0 8px var(--color-coach-pale)',
            opacity: frontEnd,
          }}
        />
        <div
          style={{
            position: 'absolute',
            ...BROWSER,
            borderRadius: 14,
            background: 'var(--color-paper)',
            border: '1px solid var(--color-line)',
            boxShadow: 'var(--shadow-panel)',
            overflow: 'hidden',
            ...rise(browser, 24),
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              height: 36,
              padding: '0 14px',
              background: 'var(--color-subtle)',
            }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{ width: 9, height: 9, borderRadius: 999, background: 'var(--color-line)' }}
              />
            ))}
            <span
              style={{
                marginLeft: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontFamily: 'var(--font-mono)',
                fontSize: 14,
                color: 'var(--color-secondary)',
              }}
            >
              {/* The website goes online at Four. */}
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: online > 0.5 ? 'var(--color-coach)' : 'transparent',
                }}
              />
              {online > 0.5 ? 'quizme.app' : ''}
            </span>
          </div>
          <PageSketch />
        </div>

        {/* The back end: a server that takes the request and does the work. */}
        <div
          style={{
            position: 'absolute',
            ...SERVER,
            borderRadius: 14,
            background: 'var(--color-paper)',
            border: '1px solid var(--color-line)',
            boxShadow: 'var(--shadow-panel)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 12,
            padding: 16,
            ...rise(server, 24),
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 40,
                padding: '0 12px',
                borderRadius: 8,
                background: 'var(--color-subtle)',
              }}
            >
              <span
                style={{ width: 40, height: 6, borderRadius: 999, background: 'var(--color-line)' }}
              />
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  background: request >= 1 ? 'var(--color-coach)' : 'var(--color-line)',
                }}
              />
            </div>
          ))}
        </div>

        {/* The database: a cylinder where the data is kept. */}
        <div
          style={{
            position: 'absolute',
            ...DATABASE,
            ...rise(database, 24),
          }}
        >
          <svg width={DATABASE.width} height={DATABASE.height} viewBox="0 0 180 200" aria-hidden>
            <path
              d="M10 30V170A80 22 0 0 0 170 170V30"
              fill="var(--color-paper)"
              stroke="var(--color-line)"
              strokeWidth={2}
            />
            <ellipse
              cx={90}
              cy={30}
              rx={80}
              ry={22}
              fill="var(--color-paper)"
              stroke="var(--color-line)"
              strokeWidth={2}
            />
          </svg>
          <span
            style={{
              position: 'absolute',
              left: 30,
              top: 110,
              width: 120,
              height: 34,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 999,
              background: 'var(--color-coach-pale)',
              fontSize: 16,
              fontWeight: 600,
              opacity: saved,
              transform: `scale(${0.8 + saved * 0.2})`,
            }}
          >
            Saved ✓
          </span>
        </div>

        <Travelling
          from={BROWSER.left + BROWSER.width}
          to={SERVER.left}
          p={request}
          word="request"
        />
        <Travelling from={SERVER.left + SERVER.width} to={DATABASE.left} p={save} word="data" />

        {/* Each label as its part is named: the cloud's on top, the other three under their picture. */}
        <PartLabel index={3} progress={named[3]} left={labelLeft(640)} top={92} width={460} boxed />
        <PartLabel index={0} progress={named[0]} left={labelLeft(230)} top={LABEL_TOP} />
        <PartLabel index={1} progress={named[1]} left={labelLeft(640)} top={LABEL_TOP} />
        <PartLabel index={2} progress={named[2]} left={labelLeft(1050)} top={LABEL_TOP} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 334,
          textAlign: 'center',
          fontSize: 38,
          fontWeight: 700,
          ...rise(promise, 16),
        }}
      >
        Learn these four, and you can make almost any app
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: TILE.top,
          display: 'flex',
          justifyContent: 'center',
          gap: TILE.gap,
        }}
      >
        {APPS.map((app, i) => (
          <AppTile key={app.name} app={app} p={apps[i]} mine={i === APPS.length - 1} />
        ))}
      </div>
    </AbsoluteFill>
  );
}
