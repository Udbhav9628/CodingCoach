import type { PreviewFile } from './previewRuntime';
import type { SourceHint } from './sourceHints';
import {
  repairFile,
  type CommentStyle,
  type StarterKeep,
  type StarterRepair,
} from './starterRepair';

type Language = PreviewFile['language'];

/** What losing part of a file does, in each language's own terms: a hidden HTML line stops
 *  showing, a hidden CSS rule stops applying, hidden JS stops running. */
const LANGUAGE_WORDS: Record<
  Language,
  { title: string; skips: string; had: string; holds: string }
> = {
  html: {
    title: "Part of your page isn't showing",
    skips: 'the browser skips',
    had: 'the page had',
    holds: 'The page is built from it, so there is nothing to show.',
  },
  css: {
    title: 'Some of your styles stopped applying',
    skips: 'the browser ignores',
    had: 'this file had',
    holds: "The page's styles live in it, so none of them apply.",
  },
  javascript: {
    title: "Part of your script isn't running",
    skips: "the browser doesn't run",
    had: 'this file had',
    holds: "The page's behaviour lives in it, so nothing on the page responds.",
  },
};

const COMMENT_WORDS: Record<CommentStyle, { where: string; remove: string }> = {
  tag: { where: 'between <!-- and -->', remove: 'the <!-- and the -->' },
  block: { where: 'between /* and */', remove: 'the /* and the */' },
  line: { where: 'behind //', remove: 'the //' },
};

const listNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const isAre = (names: string[]) => (names.length === 1 ? 'is' : 'are');

function repairWords(
  repair: StarterRepair,
  file: string,
  language: Language,
  called: string,
): SourceHint {
  const words = LANGUAGE_WORDS[language];
  const said: string[] = [];
  const { commented, missing, moved, retagged, container } = repair;
  const comment = commented && COMMENT_WORDS[commented.style];
  if (commented && comment) {
    const one = commented.first === commented.last;
    said.push(
      `${one ? `Line ${commented.first} is` : `Lines ${commented.first}–${commented.last} are`} ${comment.where}. Those marks hide what they cover, so ${words.skips} ${one ? 'that line' : 'those lines'}.`,
    );
  }
  if (missing.length)
    said.push(
      `${missing.length === 1 ? 'A line' : 'Some lines'} ${words.had} ${isAre(missing)} gone from your file: ${listNames(missing)}.`,
    );
  if (moved.length) {
    const names = listNames(moved);
    said.push(
      `${names[0].toUpperCase()}${names.slice(1)} ${isAre(moved)} outside the ${called}'s <${container}> and </${container}>, so ${moved.length === 1 ? "it isn't" : "they aren't"} part of the ${called}.`,
    );
  }
  retagged.forEach(({ name, from, to }) =>
    said.push(`Your ${name.replace(/^the /, '')} is in <${from}> now. It was a <${to}>.`),
  );
  const onlyComment = !missing.length && !moved.length && !retagged.length;
  const onlyMissing = !commented && !moved.length && !retagged.length;
  return {
    kind: commented
      ? 'commented_out'
      : missing.length
        ? 'missing_lines'
        : moved.length
          ? 'moved_lines'
          : 'changed_tag',
    title: words.title,
    text: said.join(' '),
    next:
      onlyComment && comment
        ? `Remove ${comment.remove} so those lines show again. The button below does it for you.`
        : `The button below puts the ${called} back together. Your own lines stay as they are.`,
    fix: {
      label: onlyComment
        ? 'Uncomment those lines'
        : onlyMissing
          ? 'Put the missing lines back'
          : `Put the ${called} back together`,
      file,
    },
  };
}

export interface StarterFiles {
  files: PreviewFile[];
  originalFiles: PreviewFile[];
  keep?: StarterKeep;
}

/** A starter file the learner deleted, offered back. */
export function lostFileHint({ files, originalFiles, keep }: StarterFiles): SourceHint | null {
  const lost = originalFiles.find(
    (o) => !!keep?.files[o.name] && !files.some((f) => f.name === o.name),
  );
  return lost
    ? {
        kind: 'missing_file',
        title: `${lost.name} is gone`,
        text: `Your ${lost.name} is gone. ${LANGUAGE_WORDS[lost.language].holds}`,
        next: 'Bring it back with the button below. Your other files stay as they are.',
        fix: { label: `Bring back ${lost.name}`, file: lost.name },
      }
    : null;
}

/** The first starter file whose repair passes `offer`, as a hint. */
export function repairHint(
  { files, keep }: StarterFiles,
  offer: (repair: StarterRepair) => boolean,
): SourceHint | null {
  for (const [name, fileKeep] of Object.entries(keep?.files ?? {})) {
    const live = files.find((f) => f.name === name);
    const repair = live && repairFile(live, fileKeep);
    if (repair && offer(repair))
      return repairWords(repair, name, live.language, fileKeep.called ?? 'file');
  }
  return null;
}

/** Whether the starter itself is broken right now, whatever was submitted: a starter file gone, or
 *  one of its lines hidden, gone, moved or retagged. Task checks this before showing the goal on a
 *  page that no longer has the parts the goal points at. */
export function starterIssue(starter: StarterFiles): SourceHint | null {
  return lostFileHint(starter) ?? repairHint(starter, (repair) => repair.starterLost);
}
