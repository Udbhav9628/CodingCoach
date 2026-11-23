import type { EditorProps, Monaco } from '@monaco-editor/react';
import { defineEditorTheme } from './editorTheme';
import { registerEditorAssist } from './editorAssist';

export function prepareMonaco(monaco: Monaco) {
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });
  defineEditorTheme(monaco);
  registerEditorAssist(monaco);
}

export const EDITOR_OPTIONS: EditorProps['options'] = {
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: 'var(--font-jetbrains-mono), ui-monospace, monospace',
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
