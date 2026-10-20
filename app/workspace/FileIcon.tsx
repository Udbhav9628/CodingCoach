const FILE_ICON: Record<string, [string, string]> = {
  html: ['<>', 'text-orange-400'],
  css: ['#', 'text-sky-400'],
  javascript: ['JS', 'text-yellow-300'],
};

export function FileIcon({ language }: { language: string }) {
  const [glyph, color] = FILE_ICON[language] ?? ['·', 'text-text-low'];
  return (
    <span className={`w-4 shrink-0 text-center text-[10px] font-bold ${color}`} aria-hidden>
      {glyph}
    </span>
  );
}
