export function BeatProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-300 ${
            i < current
              ? 'w-5 h-1.5 bg-white/30'
              : i === current
                ? 'w-5 h-1.5 bg-white/75'
                : 'w-2 h-2 bg-white/15'
          }`}
        />
      ))}
    </div>
  );
}
