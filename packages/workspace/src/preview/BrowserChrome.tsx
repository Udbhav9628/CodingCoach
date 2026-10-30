'use client';

// Presentational. Reload is wired by the workspace: it rebuilds from the files, not a browser reload of the iframe.

interface BrowserTab {
  title: string;
  dot?: string;
}

interface Props {
  tabs: BrowserTab[];
  activeIndex: number;
  onSelect?: (index: number) => void;
  url: string;
  /** https padlock vs plain globe. Local pages aren't served over https. */
  secure?: boolean;
  onReload?: () => void;
  light?: boolean;
  onOpen?: () => void;
}

export function BrowserChrome({
  tabs,
  activeIndex,
  onSelect,
  url,
  secure = false,
  onReload,
  light = false,
  onOpen,
}: Props) {
  return (
    <div
      className={`shrink-0 border-b ${light ? 'bg-[#dee1e6] border-[#c7c9cc]' : 'bg-surface-raised border-border'}`}
    >
      <div className="flex items-end gap-1 px-2.5 pt-2.5">
        <div className="flex gap-1.5 pb-2.5 pr-2" aria-hidden>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </div>
        {tabs.map((tab, i) => {
          const active = i === activeIndex;
          return (
            <button
              key={tab.title}
              onClick={() => {
                if (!active) onSelect?.(i);
              }}
              className={`flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-t-lg text-[11.5px] transition-colors ${
                active
                  ? light
                    ? 'bg-white text-[#1f1f1f]'
                    : 'bg-surface-sunken text-text-high'
                  : light
                    ? 'text-[#5f6368] hover:bg-white/50'
                    : 'text-text-low hover:text-text-high hover:bg-white/[0.04]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${tab.dot ?? 'bg-emerald-400/70'}`}
                aria-hidden
              />
              <span className="truncate">{tab.title}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`flex items-center gap-2 px-2.5 py-2 ${light ? 'bg-white' : 'bg-surface-sunken'}`}
      >
        <div
          className={`flex items-center gap-1 ${light ? 'text-[#5f6368]/40' : 'text-text-low/25'}`}
          aria-hidden
        >
          <span className="text-[13px] leading-none">&#8249;</span>
          <span className="text-[13px] leading-none">&#8250;</span>
        </div>
        {onReload && (
          <button
            onClick={onReload}
            title="Reload"
            aria-label="Reload"
            className={`p-0.5 rounded transition-colors ${light ? 'text-[#5f6368] hover:bg-black/5' : 'text-text-low hover:text-text-high hover:bg-white/5'}`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M20 11a8 8 0 1 0-2.3 6" />
              <path d="M20 4v7h-7" />
            </svg>
          </button>
        )}
        <div
          className={`flex-1 min-w-0 flex items-center gap-1.5 h-6 px-2.5 rounded-full ${light ? 'bg-[#f1f3f4]' : 'bg-white/[0.05] border border-border/60'}`}
        >
          <span className="text-[10px] shrink-0" aria-hidden>
            {secure ? '\u{1F512}' : '\u{1F310}'}
          </span>
          <span
            className={`truncate font-mono text-[10.5px] ${light ? 'text-[#3c4043]' : 'text-text-low'}`}
          >
            {url}
          </span>
        </div>
        {onOpen && (
          <button
            onClick={onOpen}
            title="Open in a new tab"
            aria-label="Open in a new tab"
            className={`p-0.5 rounded transition-colors ${light ? 'text-[#5f6368] hover:bg-black/5' : 'text-text-low hover:text-text-high hover:bg-white/5'}`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
