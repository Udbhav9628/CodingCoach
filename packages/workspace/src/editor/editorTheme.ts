import type { Monaco } from '@monaco-editor/react';
import { EDITOR_THEME } from '../constants';

// Monaco can't read CSS variables, so the design tokens are repeated here by value.
export function defineEditorTheme(monaco: Monaco) {
  monaco.editor.defineTheme(EDITOR_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#191B24', // code-bg
      'editor.foreground': '#E6E6EB', // code-text
      'editorLineNumber.foreground': '#5C5F6E',
      'editorLineNumber.activeForeground': '#9A9CA8', // code-text-muted
      'editor.lineHighlightBackground': '#1E2130',
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': '#E6E6EB', // code-text
      'editor.selectionBackground': '#33374A',
      'editorIndentGuide.background1': '#30333E', // code-line
      'editorIndentGuide.activeBackground1': '#4A4E5C',
      'editorWidget.background': '#232634', // code-hover
      'editorWidget.border': '#30333E',
      // The scroll thumb: code-line, a little brighter on hover and while dragging.
      'scrollbar.shadow': '#00000000',
      'scrollbarSlider.background': '#30333ECC',
      'scrollbarSlider.hoverBackground': '#4A4E5C',
      'scrollbarSlider.activeBackground': '#5C5F6E',
    },
  });
}
