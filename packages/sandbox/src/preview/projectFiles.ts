import type { PreviewFile } from './previewRuntime';
import { NAME_SHAPE } from '../constants';

// `buildSrcDoc` reads only `language`, so a file with no usable extension could never render: it is
// refused rather than left dead in a tab.
const EXTENSIONS: Record<string, PreviewFile['language']> = {
  html: 'html',
  htm: 'html',
  css: 'css',
  js: 'javascript',
};

// One reason at a time, most obvious first.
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
