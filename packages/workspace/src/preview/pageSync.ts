import { type PreviewFile } from '@coding-coach/sandbox';
import { buildFileMap, type FileMap } from '../editor/codeMap';

/** The browser reports an inline script's error by its line in the whole
 *  assembled page. Turn that back into the learner's own file and line. */
export function lineInFile(srcDoc: string, docLine: number): { file: string; line: number } | null {
  const lines = srcDoc.split('\n');
  let found: { file: string; line: number } | null = null;
  for (let i = 0; i < lines.length && i < docLine; i++) {
    const tag = lines[i].match(/<script data-file="([^"]+)">/);
    if (tag) found = { file: tag[1], line: docLine - i };
  }
  return found;
}

// While the coach types, the page refreshes line by line, like a saved file.
export const TOUR_RELOAD_MS = 120;
export const RELOAD_DEBOUNCE_MS = 450;

export function mergeMaps(
  prev: Record<string, FileMap>,
  files: PreviewFile[],
): Record<string, FileMap> {
  const out: Record<string, FileMap> = {};
  for (const f of files) {
    const built = buildFileMap(f.language, f.content);
    const map = built ?? prev[f.name];
    if (map) out[f.name] = map;
  }
  return out;
}
