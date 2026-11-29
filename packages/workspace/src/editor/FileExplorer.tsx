import type { ReactNode } from 'react';
import { FOCUS_RING, LockIcon, Tooltip } from '@coding-coach/ui';
import type { PreviewFile } from '@coding-coach/sandbox';
import { FileIcon } from './FileIcon';
import { PANE_LABEL } from '../constants';

/** A file's name and its ending: `index` and `.html`. */
const splitName = (name: string) => {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name];
};

export function FileExplorer({
  files,
  unsaved,
  activeName,
  canAdd,
  canDelete,
  newFile,
  className,
  onSelect,
  onNewFile,
  onDelete,
}: {
  files: PreviewFile[];
  unsaved: Set<string>;
  activeName?: string;
  canAdd: boolean;
  canDelete: boolean;
  newFile?: ReactNode;
  className: string;
  onSelect: (name: string) => void;
  onNewFile: () => void;
  onDelete: (name: string) => void;
}) {
  return (
    <aside
      data-tour="explorer"
      className={`flex w-44 shrink-0 flex-col border-r border-code-line ${className}`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-code-line px-3">
        <span className={PANE_LABEL}>Files</span>
        {canAdd && (
          <Tooltip label="New file" side="bottom" align="end">
            <button
              type="button"
              data-tour="newFile"
              onClick={onNewFile}
              aria-label="New file"
              className={`grid size-6 place-items-center rounded-input text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`}
            >
              <span aria-hidden className="text-body leading-none">
                +
              </span>
            </button>
          </Tooltip>
        )}
      </div>
      <div className="scroll-quiet flex-1 overflow-y-auto py-2">
        {files.map((f) => {
          const active = f.name === activeName;
          return (
            <div
              key={f.name}
              data-tour-file={f.name}
              onClick={() => onSelect(f.name)}
              className={`group mx-2 flex cursor-pointer items-center gap-2 rounded-input px-2 py-1.5 font-mono text-caption ${
                active
                  ? 'bg-code-hover text-code-text'
                  : 'text-code-text-muted hover:bg-code-hover hover:text-code-text'
              }`}
            >
              <FileIcon language={f.language} />
              <span className="flex-1 truncate">
                {/* In two pieces, so the coach can point at the name and at its ending. */}
                {splitName(f.name).map((piece) => (
                  <span key={piece} data-name-part={piece}>
                    {piece}
                  </span>
                ))}
              </span>
              {unsaved.has(f.name) && (
                <span
                  className="size-2 shrink-0 rounded-full bg-code-text"
                  title="Not run yet"
                  aria-label="Not run yet"
                />
              )}
              {f.readOnly && (
                <LockIcon
                  className="size-3 shrink-0 text-code-text-muted"
                  aria-label="Read-only"
                  role="img"
                />
              )}
              {canDelete && !f.readOnly && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(f.name);
                  }}
                  aria-label={`Delete ${f.name}`}
                  title={`Delete ${f.name}`}
                  className="rounded-input px-1 text-small leading-none text-code-text-muted opacity-0 hover:text-danger group-hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        {newFile && <div className="mx-2 mt-1">{newFile}</div>}
        {files.length === 0 && !newFile && (
          <p className="px-3 py-2 text-caption text-code-text-muted">No files yet.</p>
        )}
      </div>
    </aside>
  );
}
