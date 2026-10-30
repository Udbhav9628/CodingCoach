import type { ReactNode } from 'react';
import { ArrowLeftIcon } from '@coding-coach/ui';
import { FileIcon } from './FileIcon';
import type { PreviewFile } from '@coding-coach/sandbox';

// Files are added or deleted only on an `editable: 'open'` project, inline where the file will appear.

export function NewFileInput({
  value,
  error,
  onChange,
  onCommit,
  onCancel,
}: {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}) {
  return (
    <span className="relative flex items-center">
      <input
        autoFocus
        value={value}
        placeholder="name.html"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onCommit();
          if (e.key === 'Escape') onCancel();
        }}
        onBlur={() => {
          if (!value.trim()) onCancel();
        }}
        className={`w-full px-2 py-1.5 rounded-md bg-white/[0.07] text-[13px] font-mono text-text-high outline-none border ${
          error ? 'border-rose-400/60' : 'border-border'
        }`}
      />
      {error && (
        <span className="absolute top-full left-0 mt-1 z-10 whitespace-nowrap rounded-md border border-rose-400/30 bg-surface-raised px-2 py-1 text-[11.5px] text-rose-200/90">
          {error}
        </span>
      )}
    </span>
  );
}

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
      className={`w-52 shrink-0 border-r border-border bg-surface/40 flex flex-col ${className}`}
    >
      <div className="h-11 px-3 flex items-center justify-between border-b border-border shrink-0">
        <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
          Explorer
        </span>
        {canAdd && (
          <button
            onClick={onNewFile}
            title="New file"
            aria-label="New file"
            className="p-1 rounded text-text-low hover:text-text-high hover:bg-white/[0.06] transition-colors"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M12 11v6M9 14h6" />
            </svg>
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto py-1.5">
        {files.map((f) => {
          const active = f.name === activeName;
          return (
            <div
              key={f.name}
              data-tour-file={f.name}
              onClick={() => onSelect(f.name)}
              className={`group mx-1.5 px-2 py-1 rounded flex items-center gap-2 cursor-pointer text-[13px] font-mono ${
                active
                  ? 'bg-white/[0.08] text-text-high'
                  : 'text-text-low hover:text-text-high hover:bg-white/[0.04]'
              }`}
            >
              <FileIcon language={f.language} />
              <span className="truncate flex-1">{f.name}</span>
              {unsaved.has(f.name) && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                  title="Not saved yet"
                  aria-label="Not saved yet"
                />
              )}
              {f.readOnly && (
                <span className="text-[10px] opacity-50" title="Read-only">
                  🔒
                </span>
              )}
              {canDelete && !f.readOnly && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(f.name);
                  }}
                  aria-label={`Delete ${f.name}`}
                  title={`Delete ${f.name}`}
                  className="px-1 rounded text-[13px] leading-none text-text-low hover:text-rose-300 opacity-0 group-hover:opacity-70"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        {newFile && <div className="mx-1.5 mt-1">{newFile}</div>}
        {files.length === 0 && !newFile && (
          <p className="px-3 py-2 text-[12px] text-text-low/60">No files yet.</p>
        )}
      </div>
    </aside>
  );
}

export function IdeToolbar({
  current,
  unsaved,
  onSave,
  className,
  onBack,
  onReplayTour,
  onOpenTask,
  goalProgress,
}: {
  current?: PreviewFile;
  unsaved: boolean;
  /** Present only while something is unsaved. */
  onSave?: () => void;
  className: string;
  onBack?: () => void;
  onReplayTour?: () => void;
  onOpenTask?: () => void;
  goalProgress?: { done: number; total: number };
}) {
  return (
    <div
      className={`flex items-center gap-1 px-3 h-11 border-b border-border bg-surface/40 shrink-0 ${className}`}
    >
      {onBack && (
        <button
          onClick={onBack}
          className="mr-1 p-1.5 rounded-md text-text-low hover:text-text-high hover:bg-white/5 transition-colors"
          aria-label="Back"
        >
          <ArrowLeftIcon />
        </button>
      )}
      {current && (
        <span className="px-3 py-1.5 rounded-md bg-white/[0.07] text-[13px] font-mono text-text-high flex items-center gap-1.5">
          <FileIcon language={current.language} />
          {current.name}
          {unsaved && (
            <span
              className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
              title="Not saved yet"
              aria-label="Not saved yet"
            />
          )}
        </span>
      )}
      {onSave && (
        <button
          onClick={onSave}
          className="ml-2 px-3 py-1.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[12.5px] font-semibold hover:bg-amber-400/25 transition-colors"
        >
          Save
        </button>
      )}
      {onReplayTour && (
        <button
          onClick={onReplayTour}
          title="Watch the intro again"
          className="ml-auto px-3 py-1.5 rounded-md border border-border text-[12.5px] text-text-low hover:text-text-high hover:bg-white/[0.05] transition-colors"
        >
          ▶ Watch intro
        </button>
      )}
      {onOpenTask && (
        <button
          data-tour="task"
          onClick={onOpenTask}
          className={`${onReplayTour ? 'ml-2' : 'ml-auto'} px-3 py-1.5 rounded-md border border-border text-[12.5px] text-text-low hover:text-text-high hover:bg-white/[0.05] transition-colors`}
        >
          Task
          {goalProgress && (
            <span
              className={`ml-1.5 font-mono text-[11px] ${goalProgress.done === goalProgress.total ? 'text-emerald-400' : 'text-text-low/70'}`}
            >
              {goalProgress.done}/{goalProgress.total}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
