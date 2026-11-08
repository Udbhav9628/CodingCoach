import type { Monaco } from '@monaco-editor/react';
import { EDITOR_THEME } from '../constants';

export function defineEditorTheme(monaco: Monaco) {
  monaco.editor.defineTheme(EDITOR_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#0D1117', // --background
      'editor.foreground': '#E6EDF3', // --text-high
      'editorLineNumber.foreground': '#8B949E', // --text-low
      'editor.lineHighlightBackground': '#161B22', // --surface
      'editorCursor.foreground': '#58A6FF', // --primary
      'editor.selectionBackground': '#264F78',
      'editorIndentGuide.background': '#30363D', // --border
      'editorIndentGuide.activeBackground': '#58A6FF',
    },
  });
}
