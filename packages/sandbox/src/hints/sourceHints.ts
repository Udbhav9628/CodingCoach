import type { PreviewFile } from '../preview/previewRuntime';
import { addHtmlLineHint, type AddHtmlLineSpec } from './addHtmlLineHints';
import { lostFileHint, repairHint, type StarterFiles } from './starterHints';

// A new kind adds its spec here and its hint function to `HINTS`.
export type SourceHintSpec = AddHtmlLineSpec;

/** A one-click repair of one file. It names the file, not a finished text, so the repair is worked
 *  out from the file as it is when the button is pressed and never undoes typing done since. */
export interface SourceFix {
  label: string;
  file: string;
}

export interface SourceHint {
  kind: string;
  title: string;
  text: string;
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

// A lost starter file first, then a lost starter line, then the step's own hints. A starter repair is
// only offered for the failure it explains.
export function sourceHint({
  spec,
  failed,
  ...starter
}: StarterFiles & {
  spec?: SourceHintSpec;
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
