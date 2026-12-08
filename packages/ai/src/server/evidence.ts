import type { AttachedCode, ChangesSince, Screen } from '../types';
import { CONSOLE_LINES, FILE_CAP, SPOT_TEXT } from './constants';
import { numberLines } from './numberLines';

// The learner's screen in words the model reads easily. One home, so the newest turn and the earlier turns of
// the conversation read the same way.

/** A span of time as a person says it: "40 seconds", "3 minutes", "2 hours". */
export const ago = (s: number) =>
  s < 90
    ? `${Math.round(s)} seconds`
    : s < 5400
      ? `${Math.round(s / 60)} minutes`
      : `${Math.round(s / 3600)} hours`;

/** Each file, its own and the coach's read-only ones alike, its lines numbered as in the editor. */
function filesText(files: Screen['files']): string[] {
  return files.flatMap((f) => {
    const who = f.readOnly ? 'written by the coach, read-only' : 'their own';
    return [`--- ${f.name} (${who}) ---`, numberLines(f.content).slice(0, FILE_CAP)];
  });
}

/** Every element on the page that has an id, and what it shows. */
const pageSpots = (page: Screen['page']) =>
  page.length
    ? page.map((p) => {
        const shows = p.hidden
          ? 'hidden'
          : p.text
            ? `shows "${p.text.slice(0, SPOT_TEXT)}"`
            : 'is empty';
        return `- ${p.id}: ${shows}`;
      })
    : ['(none)'];

/** The error the page stopped with, and where. */
function errorText(error: NonNullable<Screen['error']>): string {
  const where = error.line ? ` (${error.file ? error.file + ', ' : ''}line ${error.line})` : '';
  return `${error.message}${where}`;
}

type Edit = ChangesSince['edits'][number];

/** One run of changed lines as two pieces of code: the older lines as they were (no numbers: they are no
 *  longer on screen), and the newer ones numbered as in the file now, so the coach can point at them. */
function editBlock(e: Edit, older: string, newer: string, gone: string, none: string): string[] {
  const where =
    e.added.length > 1
      ? `${e.file}, lines ${e.line} to ${e.line + e.added.length - 1}:`
      : `${e.file}, line ${e.line}:`;
  return [
    where,
    `${older}:`,
    ...(e.removed.length ? ['<<<', ...e.removed, '>>>'] : [none]),
    `${newer}:`,
    ...(e.added.length ? ['<<<', numberLines(e.added.join('\n'), e.line), '>>>'] : [gone]),
  ];
}

/** What they changed since the coach's last turn: every edit as the code before and the code now, the
 *  error, and new console output. */
function changesText(since: ChangesSince): string[] {
  if (!since.edits.length && !since.error && !since.consoleNew.length)
    return ['- Nothing. Their files, error and console are all as they were.'];
  const out = since.edits.flatMap((e) =>
    editBlock(e, 'Before', 'Now', '(those lines were deleted)', '(nothing there before)'),
  );
  if (since.error)
    out.push(
      since.error === 'cleared'
        ? '- The error went away.'
        : `- A new error appeared: ${since.error}`,
    );
  if (since.consoleNew.length)
    out.push('- New console output:', ...since.consoleNew.map((l) => `    ${l}`));
  return out;
}

/** What is typed in their editor but not saved: each run of lines as last saved, and as typed now. */
function unsavedText(edits: NonNullable<Screen['unsaved']>): string[] {
  return edits.flatMap((e) =>
    editBlock(
      e,
      'As saved (what the page is built from)',
      'As typed (in their editor, not saved)',
      '(deleted, not saved yet)',
      '(nothing there in the save)',
    ),
  );
}

/** The lines they selected, numbered as in their file. They may have edited since, so say if the file no
 *  longer reads this way. */
export function attachedText(a: AttachedCode, files: Screen['files']): string[] {
  const now = files
    .find((f) => f.name === a.file)
    ?.content.split('\n')
    .slice(a.from - 1, a.to)
    .join('\n');
  return [
    `They selected it in ${a.file}, ${a.from === a.to ? `line ${a.from}` : `lines ${a.from} to ${a.to}`}:`,
    '<<<',
    numberLines(a.code, a.from),
    '>>>',
    ...(now === a.code
      ? []
      : [
          `Those lines no longer read exactly like this in ${a.file}: they edited it after selecting, so the line numbers may have moved. Go by the files for what the code says.`,
        ]),
  ];
}

/** Their whole screen at one turn: "then" for an earlier turn, "now" for the newest, which shows only the
 *  latest console lines. Everything the coach saw then. */
export function screenText(screen: Screen, when: 'then' | 'now'): string[] {
  const now = when === 'now';
  const log = now ? screen.console.slice(-CONSOLE_LINES) : screen.console;
  return [
    ...(screen.since
      ? [
          now
            ? 'What they have changed since your last turn:'
            : 'What they had changed since your turn before:',
          ...changesText(screen.since),
        ]
      : []),
    `Their files ${when}${screen.unsaved ? ', as typed in their editor' : ''}:`,
    ...filesText(screen.files),
    ...(screen.unsaved
      ? [
          `Not saved ${when}: their page is built from their last save, so it ${now ? "doesn't" : "didn't"} show these yet:`,
          ...unsavedText(screen.unsaved),
        ]
      : []),
    now
      ? 'What their page shows now (quote these words exactly for "theirs"):'
      : 'What their page showed then:',
    ...(screen.pageText === null
      ? [
          `(their page could not be read ${when}, so you don't know what it ${now ? 'shows' : 'showed'}: don't say what is on it, or that it is blank)`,
        ]
      : [
          screen.pageText.trim() || `(nothing: the page ${now ? 'is' : 'was'} blank)`,
          `The elements on their page that have an id, and what each ${now ? 'shows' : 'showed'} ${when}:`,
          ...pageSpots(screen.page),
        ]),
    screen.error
      ? `Their page ${now ? 'has' : 'had'} stopped with an error: ${errorText(screen.error)}`
      : `Their page ${now ? 'has' : 'had'} no error.`,
    ...(log.length
      ? [
          now ? 'Their console now (the latest lines):' : 'Their console then:',
          ...log.map((l) => `- ${l}`),
        ]
      : [`Their console ${now ? 'is' : 'was'} empty.`]),
  ];
}
