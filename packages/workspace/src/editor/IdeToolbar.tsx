import { FOCUS_RING } from '@coding-coach/ui';
import type { PreviewFile } from '@coding-coach/sandbox';
import { PANE_BAR } from '../constants';
import { FileIcon } from './FileIcon';

/** The bar over the code: the open file's tab. Saving is what updates the page, so while the file
 *  has changes the tab says how, and the hint itself saves too. */
export function IdeToolbar({
  current,
  unsaved,
  saveShortcut,
  onSave,
  className,
}: {
  current?: PreviewFile;
  unsaved: boolean;
  saveShortcut: string;
  onSave: () => void;
  className: string;
}) {
  return (
    <div className={`${PANE_BAR} items-stretch gap-1 px-2 ${className}`}>
      {current && (
        <span className="-mb-px flex items-center gap-1.5 border-b-2 border-progress px-2.5 font-mono text-caption text-code-text">
          <FileIcon language={current.language} />
          {current.name}
          {unsaved && (
            <span
              className="size-2 shrink-0 rounded-full bg-code-text"
              title="Not saved yet"
              aria-label="Not saved yet"
            />
          )}
        </span>
      )}
      <span className="flex-1" />
      {unsaved && (
        <span className="flex items-center">
          <button
            type="button"
            onClick={onSave}
            className={`rounded-input px-2 py-0.5 text-caption text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`}
          >
            <kbd className="font-sans text-code-text">{saveShortcut}</kbd> to save and see it
          </button>
        </span>
      )}
    </div>
  );
}
