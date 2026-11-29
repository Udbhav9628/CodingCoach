export function NewFileInput({
  value,
  error,
  onChange,
  onCommit,
  onCancel,
  shown,
}: {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
  onCommit: () => void;
  onCancel: () => void;
  /** The coach typing a name into it: shown, not focused or edited. */
  shown?: boolean;
}) {
  return (
    <span className="relative flex items-center">
      <input
        autoFocus={!shown}
        readOnly={shown}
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
        className={`w-full rounded-input border bg-code-hover px-2 py-1.5 font-mono text-small text-code-text outline-none placeholder:text-code-text-muted ${
          error ? 'border-danger' : 'border-code-line'
        }`}
      />
      {error && (
        <span className="absolute left-0 top-full z-10 mt-1 whitespace-nowrap rounded-input border border-danger/40 bg-code-bg px-2 py-1 text-caption text-code-text">
          {error}
        </span>
      )}
    </span>
  );
}
