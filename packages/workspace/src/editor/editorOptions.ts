import type { EditorProps, Monaco } from '@monaco-editor/react';
import { MONO_FONT_STACK } from '@coding-coach/ui';
import { defineEditorTheme } from './editorTheme';
import { registerEditorAssist } from './editorAssist';

export function prepareMonaco(monaco: Monaco) {
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });
  // Format on save keeps the page frame the way the lessons write it: what is inside `html` indented,
  // no blank lines added, and long lines left whole (the editor wraps them).
  const html = monaco.html.htmlDefaults;
  html.setOptions({
    ...html.options,
    format: { ...html.options.format, indentInnerHtml: true, extraLiners: '', wrapLineLength: 0 },
  });
  defineEditorTheme(monaco);
  registerEditorAssist(monaco);
}

export const EDITOR_OPTIONS: EditorProps['options'] = {
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: MONO_FONT_STACK,
  lineNumbers: 'on',
  scrollBeyondLastLine: false,
  // A beginner never needs to scroll sideways: long lines wrap, and the ruler on the right edge
  // (where Monaco marks the cursor and changes) is noise here.
  wordWrap: 'on',
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  overviewRulerBorder: false,
  // A thin, quiet thumb that only shows its track on hover (styled in globals.css).
  scrollbar: {
    horizontal: 'hidden',
    verticalScrollbarSize: 10,
    verticalSliderSize: 6,
    useShadows: false,
  },
  padding: { top: 16 },
  automaticLayout: true,
  tabSize: 2,
};
