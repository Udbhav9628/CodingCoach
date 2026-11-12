// Flat illustrations of the shop's three products, so the demo shop looks finished.

export type ProductId = 'lamp' | 'throw' | 'mug';

export function ProductArt({ id }: { id: ProductId }) {
  return (
    <svg viewBox="0 0 120 64" className="h-full w-full" aria-hidden>
      {id === 'lamp' && (
        <>
          <rect width="120" height="64" fill="#f6efe4" />
          <path d="M44 14h32l8 20H36z" fill="#e0b25c" />
          <path d="M44 14h32l2 5H42z" fill="#efc977" />
          <rect x="58" y="34" width="4" height="18" fill="#a8792f" />
          <rect x="48" y="52" width="24" height="4" rx="2" fill="#8a6224" />
        </>
      )}
      {id === 'throw' && (
        <>
          <rect width="120" height="64" fill="#eef1ee" />
          <path d="M34 16h52v32H34z" fill="#7d9b85" />
          <path d="M34 22h52M34 30h52M34 38h52" stroke="#a9c1ae" strokeWidth="2.5" />
          <path
            d="M34 48l4 6M42 48l4 6M50 48l4 6M58 48l4 6M66 48l4 6M74 48l4 6M82 48l4 6"
            stroke="#7d9b85"
            strokeWidth="1.5"
          />
          <path d="M86 16v32l-6-4V20z" fill="#66846e" />
        </>
      )}
      {id === 'mug' && (
        <>
          <rect width="120" height="64" fill="#f3ece8" />
          <path d="M46 20h26v24a6 6 0 0 1-6 6H52a6 6 0 0 1-6-6z" fill="#c4704f" />
          <path d="M72 26h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#c4704f" strokeWidth="4" />
          <rect x="46" y="20" width="26" height="5" fill="#d9896a" />
          <rect x="40" y="50" width="38" height="3" rx="1.5" fill="#e2d3cb" />
        </>
      )}
    </svg>
  );
}
