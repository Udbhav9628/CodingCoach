import { useState } from 'react';
import { PREVIEW_LAYOUT_KEY } from '../constants';

interface PreviewLayout {
  /** The learner chose the page as a card over the editor, rather than a pane beside it. */
  floating: boolean;
  /** The card is folded down to its bar. */
  collapsed: boolean;
}

const DOCKED: PreviewLayout = { floating: false, collapsed: false };

function load(): PreviewLayout {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREVIEW_LAYOUT_KEY) ?? 'null');
    return {
      floating: parsed?.floating === true,
      collapsed: parsed?.collapsed === true,
    };
  } catch {
    return DOCKED;
  }
}

/** Where the learner wants the preview, kept across reloads. It is only their choice: the coach docks it
 *  while it talks, whatever this says. */
export function usePreviewLayout() {
  const [layout, setLayout] = useState<PreviewLayout>(() =>
    typeof window === 'undefined' ? DOCKED : load(),
  );
  const update = (next: PreviewLayout) => {
    setLayout(next);
    try {
      localStorage.setItem(PREVIEW_LAYOUT_KEY, JSON.stringify(next));
    } catch {
      // Private mode, or the quota is full: the choice just won't outlast the page.
    }
  };
  return {
    ...layout,
    toggleFloating: () => update({ floating: !layout.floating, collapsed: false }),
    toggleCollapsed: () => update({ ...layout, collapsed: !layout.collapsed }),
  };
}
