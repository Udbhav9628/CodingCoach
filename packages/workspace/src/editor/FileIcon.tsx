// The editor's own colours, so a file's mark matches the code inside it.
const FILE_ICON: Record<string, [string, string]> = {
  html: ['<>', 'text-code-number'],
  css: ['#', 'text-code-function'],
  javascript: ['JS', 'text-code-class'],
};

export function FileIcon({ language }: { language: string }) {
  const [glyph, color] = FILE_ICON[language] ?? ['·', 'text-code-text-muted'];
  return (
    <span
      className={`w-4 shrink-0 text-center font-mono text-micro font-bold ${color}`}
      aria-hidden
    >
      {glyph}
    </span>
  );
}
