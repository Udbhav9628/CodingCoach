import type { Monaco } from '@monaco-editor/react';

// One editor palette, defined once.
//
// Monaco themes are registered globally by name, and an editor asking for a name
// nobody has defined silently falls back to the default LIGHT theme. That is
// exactly what happened to the capstone workspace: it passed `theme="github-dark"`
// while the three components that defined it were all on other screens, so the
// learner got a white editor on that one topic. Keeping the definition in one
// place means a new workspace can never inherit the name without the colours.
export const EDITOR_THEME = 'github-dark';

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
