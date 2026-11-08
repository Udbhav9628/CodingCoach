import type { PreviewFile } from './previewRuntime';
import { addHtmlLineHint, type AddHtmlLineSpec } from './addHtmlLineHints';
import { lostFileHint, repairHint, type StarterFiles } from './starterHints';

/** The beginner hints an exercise gets, picked by what kind of step it asks for. A new kind adds
 *  its spec here and its hint function to `HINTS`. */
export type SourceHintSpec = AddHtmlLineSpec;

/** A one-click repair of one file. It names the file, not a finished text, so the repair is worked
 *  out from the file as it is when the button is pressed and never undoes typing done since. */
export interface SourceFix {
  label: string;
  file: string;
}

/** One hint, ready to show. */
export interface SourceHint {
  kind: string;
  title: string;
  /** What is wrong, in words a first-time reader can act on. */
  text: string;
  /** The one thing to do next. */
  next: string;
  fix?: SourceFix;
}

type HintFor<K extends SourceHintSpec['kind']> = (
  files: PreviewFile[],
  spec: Extract<SourceHintSpec, { kind: K }>,
) => SourceHint | null;

// Keyed by every kind in `SourceHintSpec`, so a kind added there without its hint function here
// does not compile.
const HINTS: { [K in SourceHintSpec['kind']]: HintFor<K> } = {
  'add-html-line': addHtmlLineHint,
};

function stepHint<K extends SourceHintSpec['kind']>(
  files: PreviewFile[],
  spec: Extract<SourceHintSpec, { kind: K }>,
): SourceHint | null {
  return (HINTS[spec.kind as K] as HintFor<K>)(files, spec);
}

/** The one hint to show after a failed Submit, or null to show the failed checks as they are.
 *  A lost starter file comes first, then a starter line that is hidden or gone, then the hints for
 *  the step the exercise asks for. A starter repair is only offered for the failure it explains,
 *  never ahead of the real one. */
export function sourceHint({
  spec,
  failed,
  ...starter
}: StarterFiles & {
  spec?: SourceHintSpec;
  /** Labels of the checks that failed. */
  failed: string[];
}): SourceHint | null {
  const lost = lostFileHint(starter);
  if (lost) return lost;

  const check = starter.keep?.check;
  const starterFailed = !!check && failed.includes(check);
  const stepFailed = failed.some((label) => label !== check);
  const repaired = repairHint(
    starter,
    (repair) => starterFailed || (repair.addedHidden && stepFailed),
  );
  if (repaired) return repaired;

  return spec ? stepHint(starter.files, spec) : null;
}
