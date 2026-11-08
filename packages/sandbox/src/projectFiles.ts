import type { PreviewFile } from './previewRuntime';
import { NAME_SHAPE } from './constants';

// `buildSrcDoc` decides what a file is from its `language`, and nothing else, so
// the extension → language mapping is the load-bearing decision and has to be
// settled at creation time. A file with no usable extension can never render, so
// it is refused rather than created and left dead in a tab.
const EXTENSIONS: Record<string, PreviewFile['language']> = {
  html: 'html',
  htm: 'html',
  css: 'css',
  js: 'javascript',
};

/** Returns the new file, or the reason it can't be made — in the learner's
 *  language, one reason at a time, most obvious first. */
export function makeFile(
  raw: string,
  existing: PreviewFile[],
  maxFiles: number,
): { file: PreviewFile } | { error: string } {
  const name = raw.trim();
  if (!name) return { error: 'Give the file a name.' };
  if (!NAME_SHAPE.test(name)) {
    return { error: 'File names here are letters, numbers, dots, dashes and underscores.' };
  }
  const language = EXTENSIONS[name.split('.').pop()?.toLowerCase() ?? ''];
  if (!language) {
    return { error: 'This is a web page, so a file has to end in .html, .css or .js.' };
  }
  if (existing.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
    return { error: `There's already a file called ${name}.` };
  }
  if (existing.length >= maxFiles) {
    return { error: `${maxFiles} files is the most this project holds.` };
  }
  return { file: { name, language, content: '' } };
}
