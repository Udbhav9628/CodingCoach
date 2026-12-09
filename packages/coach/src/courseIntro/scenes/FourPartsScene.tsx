import { AbsoluteFill } from 'remotion';
import { COURSE_PARTS } from '@coding-coach/content';
import { PartIcon } from './PartIcon';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';
import { PART_CENTRES, Travelling, useTravel } from './Travelling';

// Beats: "The front end" the browser lights up, "The back end" a server takes the request, "The database" saves
// it, "And deployment" the app goes onto the internet and phones anywhere open it. Each part's label comes with
// its picture. Then, at "Other apps", the diagram steps back, and each kind of app lands on its own word ("food
// delivery", "train booking", "chat", "so will yours"), each built from the same four.
// The voice is the clock: each picture moves on the word that names it.

/** The apps the four parts make, with a drawing each (stroked in the current colour). The last is theirs. */
const APPS = [
  {
    name: 'Food delivery',
    icon: (
      <>
        <path d="M3 11h18a9 9 0 0 1-18 0z" />
        <path d="M8 7.5c0-1.5 1-2 1-3.5M12 7.5c0-1.5 1-2 1-3.5M16 7.5c0-1.5 1-2 1-3.5" />
      </>
    ),
  },
  {
    name: 'Train booking',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
      </>
    ),
  },
  { name: 'Chat', icon: <path d="M4 5h16v11H9l-5 4z" /> },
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

// The scene is 1280 × 720: four columns, one per part, each a picture with its label under it. The fourth is
// the internet: the app is put there, and people anywhere open it.
const BROWSER = { left: 30, top: 140, width: 260, height: 170 };
const SERVER = { left: 405, top: 140, width: 150, height: 170 };
// Drawn at its drawing's own size, so the cylinder isn't scaled off-centre from the badge on it.
const DATABASE = { left: 710, top: 128, width: 180, height: 200 };
const GLOBE = { x: PART_CENTRES[3], y: 222, r: 58 };
/** The devices that open the app once it is online, around the globe: a phone, a phone, a laptop. */
const DEVICES = [
  { x: 1010, y: 160, w: 34, h: 56 },
  { x: 1230, y: 160, w: 34, h: 56 },
  { x: 1120, y: 322, w: 58, h: 38 },
];
/** The row the requests travel along: the middle of the server and the database. */
const LINE_Y = 225;
const LABEL_WIDTH = 290;
const LABEL_TOP = 362;

/** One part's label: its name, what it does, and the tools it uses. */
function PartLabel({ index, progress }: { index: number; progress: number }) {
  const part = COURSE_PARTS[index];
  return (
    <div
      style={{
        position: 'absolute',
        left: PART_CENTRES[index] - LABEL_WIDTH / 2,
        top: LABEL_TOP,
        width: LABEL_WIDTH,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        ...rise(progress, 16),
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 700 }}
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
          marginTop: 10,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        {part.tools.map((tool) => (
          <span
            key={tool}
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              background: 'var(--color-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: 14,
            }}
          >
            {tool}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A wireframe of a web page, so the browser reads as a website before any label says so. */
function PageSketch() {
  const block = { background: 'var(--color-subtle)', borderRadius: 6 } as const;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
      <div style={{ ...block, height: 12, width: '40%' }} />
      <div style={{ ...block, height: 24, width: '78%', background: 'var(--color-line)' }} />
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ ...block, height: 56, flex: 1 }} />
        <div style={{ ...block, height: 56, flex: 1 }} />
      </div>
    </div>
  );
}

/** The internet: a globe the app is put on, and the phones and laptop that open it from anywhere, one after
 *  another, each line drawn as it connects. */
function Internet({ shown, reached }: { shown: number; reached: number[] }) {
  return (
    <>
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: 'absolute', inset: 0 }}
        aria-hidden
      >
        {DEVICES.map((d, i) => (
          <line
            key={i}
            x1={GLOBE.x}
            y1={GLOBE.y}
            x2={GLOBE.x + (d.x - GLOBE.x) * reached[i]}
            y2={GLOBE.y + (d.y - GLOBE.y) * reached[i]}
            stroke="var(--color-coach)"
            strokeWidth={2}
            strokeDasharray="5 5"
          />
        ))}
        <g
          opacity={shown}
          transform={`translate(${GLOBE.x} ${GLOBE.y}) scale(${0.8 + shown * 0.2})`}
        >
          <circle
            r={GLOBE.r}
            fill="var(--color-paper)"
            stroke="var(--color-ink)"
            strokeWidth={2.5}
          />
          <ellipse
            rx={GLOBE.r * 0.45}
            ry={GLOBE.r}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth={2}
          />
          <path
            d={`M${-GLOBE.r} 0H${GLOBE.r}M${-GLOBE.r * 0.86} ${-GLOBE.r / 2}H${GLOBE.r * 0.86}M${-GLOBE.r * 0.86} ${GLOBE.r / 2}H${GLOBE.r * 0.86}`}
            stroke="var(--color-ink)"
            strokeWidth={2}
          />
        </g>
      </svg>
      {DEVICES.map((d, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: d.x - d.w / 2,
            top: d.y - d.h / 2,
            width: d.w,
            height: d.h,
            display: 'grid',
            placeItems: 'center',
            borderRadius: d.w > d.h ? 6 : 9,
            border: '3px solid var(--color-ink)',
            background: 'var(--color-paper)',
            opacity: reached[i] > 0 ? 1 : 0,
            transform: `scale(${0.6 + Math.min(1, reached[i] * 2) * 0.4})`,
          }}
        >
          {/* The app on its screen once the line reaches it. */}
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              background: 'var(--color-coach)',
              opacity: reached[i] >= 1 ? 1 : 0,
            }}
          />
        </span>
      ))}
    </>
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
  const request = useTravel(beats, 1, TRAVEL);
  const database = useArrive(beats, 2);
  const save = useTravel(beats, 2, TRAVEL);
  const saved = useArrive(beats, 2, TRAVEL);
  const internet = useArrive(beats, 3);
  const online = useArrive(beats, 3, 10);
  // Each device connects a little after the one before it.
  const reached = [
    useTravel(beats, 3, 18, 14),
    useTravel(beats, 3, 18, 30),
    useTravel(beats, 3, 18, 46),
  ];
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
              {/* Only on this laptop until Four puts it on the internet. */}
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: online > 0.5 ? 'var(--color-coach)' : 'var(--color-line)',
                }}
              />
              {online > 0.5 ? 'quizme.app' : 'localhost'}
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
              top: 96,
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

        <Internet shown={internet} reached={reached} />

        <Travelling
          from={BROWSER.left + BROWSER.width}
          to={SERVER.left}
          y={LINE_Y}
          p={request}
          word="request"
        />
        <Travelling
          from={SERVER.left + SERVER.width}
          to={DATABASE.left}
          y={LINE_Y}
          p={save}
          word="data"
        />

        {named.map((p, i) => (
          <PartLabel key={COURSE_PARTS[i].name} index={i} progress={p} />
        ))}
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
        Different apps, the same four parts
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
