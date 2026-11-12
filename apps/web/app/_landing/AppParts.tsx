import {
  GEO,
  LIVE_URL,
  type DeployFrame,
  type EditorLine,
  type ExplorerEntry,
  type HeroFrame,
  type StepperFrame,
  type Who,
} from './heroScript';
import { TOKEN_CLASS, tokenize } from './highlight';
import { Stepper } from './LessonParts';
import { Flag } from './Overlay';

// The app's panels, simplified: the same dark tokens and panel labels as the workspace, without
// its controls.

const FILE_ICON: Record<ExplorerEntry['kind'], [string, string]> = {
  html: ['<>', 'text-orange-400'],
  css: ['#', 'text-sky-400'],
  js: ['JS', 'text-yellow-300'],
  jsx: ['JSX', 'text-cyan-300'],
  json: ['{}', 'text-amber-200'],
  folder: ['▾', 'text-text-low'],
  'folder-closed': ['▸', 'text-text-low'],
};

const PANEL_LABEL = 'text-[10.5px] font-bold uppercase tracking-widest';

const PRESSED = 'scale-95 ring-4';

export function TopBar({
  deployPressed,
  runPressed,
  stepper,
}: {
  deployPressed: boolean;
  runPressed: boolean;
  stepper: StepperFrame | null;
}) {
  return (
    <div
      className="flex shrink-0 items-center justify-between border-b border-border bg-surface/40 px-3"
      style={{ height: GEO.topBarH }}
    >
      <span className="text-[12.5px] text-text-low">
        <span className="text-text-high">nilaya</span> · your project
      </span>
      <div className="flex items-center gap-2">
        {stepper && (
          <span className="mr-2">
            <Stepper stepper={stepper} />
          </span>
        )}
        <span
          className={`flex h-7 items-center justify-center gap-1.5 rounded-md border border-border text-[12px] text-text-high transition-transform duration-150 ${
            runPressed ? `${PRESSED} ring-white/15` : ''
          }`}
          style={{ width: GEO.runW }}
        >
          <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
            <path d="M5 3l8 5-8 5z" fill="currentColor" />
          </svg>
          Run checks
        </span>
        <span
          className={`flex h-7 items-center justify-center gap-1.5 rounded-md bg-primary/90 text-[12px] font-medium text-white transition-transform duration-150 ${
            deployPressed ? `${PRESSED} ring-primary/30` : ''
          }`}
          style={{ width: GEO.deployW }}
        >
          <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
            <path d="M8 2l5 6H9.5v6h-3V8H3z" fill="currentColor" />
          </svg>
          Deploy
        </span>
      </div>
    </div>
  );
}

export function DeployPanel({ deploy }: { deploy: DeployFrame }) {
  const steps = ['Build the client', 'Start the server', 'Connect the database'];
  return (
    <div
      className="absolute right-3 z-10 w-[250px] animate-[caption-in_200ms_ease-out] rounded-lg border border-white/10 bg-surface-raised p-3 motion-reduce:animate-none"
      style={{ top: GEO.topBarH + 6 }}
    >
      <div className="text-[12px] font-medium text-text-high">Deploying nilaya</div>
      <ul className="mt-2 space-y-1.5 text-[12px]">
        {steps.map((step, i) => {
          const done = i < deploy.done;
          return (
            <li
              key={step}
              className={`flex items-center gap-2 ${done ? 'text-text-high' : 'text-text-low'}`}
            >
              <span
                className={`grid size-3.5 place-items-center rounded-full text-[9px] ${
                  done ? 'bg-emerald-500 text-white' : 'border border-border'
                }`}
              >
                {done ? '✓' : ''}
              </span>
              {step}
            </li>
          );
        })}
      </ul>
      {deploy.live && (
        <div className="mt-2.5 rounded-md bg-emerald-500/10 px-2 py-1.5 font-site-mono text-[11.5px] text-emerald-300">
          Live at {LIVE_URL}
        </div>
      )}
    </div>
  );
}

export function Explorer({ entries, active }: { entries: ExplorerEntry[]; active: string }) {
  return (
    <aside
      className="flex shrink-0 flex-col border-r border-border bg-surface/40"
      style={{ width: GEO.explorerW }}
    >
      <div className="flex h-9 shrink-0 items-center border-b border-border px-3">
        <span className={`${PANEL_LABEL} text-text-low`}>Explorer</span>
      </div>
      <div className="space-y-0.5 py-1.5">
        {entries.map((entry) => {
          const [glyph, color] = FILE_ICON[entry.kind];
          return (
            <div
              key={`${entry.depth}-${entry.name}`}
              className={`mx-1.5 flex animate-[caption-in_250ms_ease-out] items-center gap-1.5 rounded py-1 pr-2 font-mono text-[11.5px] motion-reduce:animate-none ${
                entry.name === active ? 'bg-white/[0.07] text-text-high' : 'text-text-low'
              }`}
              style={{ paddingLeft: 6 + entry.depth * 12 }}
            >
              <span className={`w-5 shrink-0 text-center text-[8.5px] font-bold ${color}`}>
                {glyph}
              </span>
              <span className="truncate">{entry.name}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function Code({ text }: { text: string }) {
  return (
    <>
      {tokenize(text).map((token, i) => (
        <span key={i} className={TOKEN_CLASS[token.kind]}>
          {token.text}
        </span>
      ))}
    </>
  );
}

const RING =
  'rounded-[4px] outline-2 outline-offset-1 outline-site-coach animate-[caption-in_300ms_ease-out] motion-reduce:animate-none';

function LineText({ line }: { line: EditorLine }) {
  const at = line.ring ? line.text.indexOf(line.ring) : -1;
  if (!line.ring || at < 0) return <Code text={line.text} />;
  return (
    <>
      <Code text={line.text.slice(0, at)} />
      <span className={RING}>
        <Code text={line.ring} />
      </span>
      <Code text={line.text.slice(at + line.ring.length)} />
    </>
  );
}

function Caret({ who }: { who: Who }) {
  return (
    <span className="relative inline-block h-[13px] w-[2px] translate-y-[2px] align-baseline">
      <span className={`absolute inset-0 ${who === 'coach' ? 'bg-indigo-400' : 'bg-text-high'}`} />
      <Flag who={who} className="absolute left-0.5 top-[15px] z-10" />
    </span>
  );
}

// While the coach types, its line is lit; once it's done the light fades, and a bar stays in the
// gutter, so the line still reads as the coach's.
const COACH_LINE: Record<NonNullable<EditorLine['coach']>, string> = {
  typing: 'bg-indigo-500/20',
  wrote: 'bg-transparent',
};

/** An indigo outline on the panel the coach is working in. */
const COACH_HERE = 'ring-1 ring-inset ring-indigo-400/60';

export function Editor({
  file,
  lines,
  caret,
  toast,
  coachHere,
}: {
  file: string;
  lines: EditorLine[];
  caret: HeroFrame['caret'];
  toast: string | null;
  coachHere: boolean;
}) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-background">
      <div
        className="flex shrink-0 items-end border-b border-border bg-surface/40 px-2"
        style={{ height: GEO.tabsH }}
      >
        <div className="flex h-8 items-center rounded-t-md border-x border-t border-border bg-background px-3 font-mono text-[11.5px] text-text-high">
          {file}
        </div>
      </div>
      {toast && (
        <div className="absolute right-3 top-[44px] z-10 animate-[caption-in_250ms_ease-out] rounded-md border border-border bg-surface-raised px-2.5 py-1 text-[11.5px] text-text-high motion-reduce:animate-none">
          {toast}
        </div>
      )}
      <div
        className={`min-h-0 flex-1 overflow-hidden font-site-mono text-[11.5px] transition-shadow duration-300 ${
          coachHere ? COACH_HERE : ''
        }`}
        style={{ paddingTop: GEO.codeTop, lineHeight: `${GEO.lineH}px` }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className={`flex whitespace-pre transition-colors duration-700 ${
              line.coach ? COACH_LINE[line.coach] : ''
            }`}
          >
            <span
              className={`shrink-0 select-none pr-3 text-right text-code-comment ${
                line.coach ? 'shadow-[inset_2px_0_0_var(--color-site-coach)]' : ''
              }`}
              style={{ width: GEO.gutterW }}
            >
              {i + 1}
            </span>
            <span>
              {caret?.line === i ? (
                <>
                  <LineText line={{ ...line, text: line.text.slice(0, caret.col) }} />
                  <Caret who={caret.who} />
                  <Code text={line.text.slice(caret.col)} />
                </>
              ) : (
                <LineText line={line} />
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BottomPanel({
  panel,
  coachHere,
}: {
  panel: HeroFrame['panel'];
  coachHere: boolean;
}) {
  const tab = (name: 'console' | 'terminal') =>
    `${PANEL_LABEL} ${panel.tab === name ? 'text-text-high' : 'text-text-low/50'}`;
  return (
    <div
      className={`flex shrink-0 flex-col border-t border-border bg-surface-sunken transition-shadow duration-300 ${
        coachHere ? COACH_HERE : ''
      }`}
      style={{ height: GEO.panelH }}
    >
      <div
        className="flex shrink-0 items-center gap-4 border-b border-border/50 px-4"
        style={{ height: GEO.panelTabsH }}
      >
        <span className={tab('console')}>Console</span>
        <span className={tab('terminal')}>Terminal</span>
      </div>
      <div
        className="px-4 pt-1.5 font-site-mono text-[11.5px]"
        style={{ lineHeight: `${GEO.lineH}px` }}
      >
        {panel.lines.length === 0 ? (
          <p className="text-text-low/60">
            {panel.tab === 'console' ? 'Nothing logged yet.' : '$'}
          </p>
        ) : (
          panel.lines.map((line, i) => (
            <p
              key={`${i}-${line.text}`}
              className={`flex ${
                line.text.startsWith('$') || line.kind === 'input'
                  ? 'text-text-high'
                  : panel.tab === 'terminal' || line.kind === 'output'
                    ? 'text-text-low'
                    : 'text-code-fg'
              }`}
            >
              {line.kind && (
                <span className="w-4 shrink-0 text-text-low/60">
                  {line.kind === 'input' ? '›' : '‹'}
                </span>
              )}
              <span className="whitespace-pre">
                {panel.ring === i ? (
                  <span className={RING}>{line.text}</span>
                ) : panel.caret?.line === i ? (
                  <>
                    {line.text.slice(0, panel.caret.col)}
                    <Caret who={panel.caret.who} />
                  </>
                ) : (
                  line.text
                )}
              </span>
            </p>
          ))
        )}
      </div>
    </div>
  );
}
