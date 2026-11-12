import { ORDER_ID, type PreviewFrame, type Tone } from './heroScript';
import { ProductArt, type ProductId } from './ProductArt';

// Sizes here match GEO in heroScript (chrome 34, header 40, cards from 12px in, image 64, button
// 24), which is where the student's mouse aims.

const PRODUCTS: { id: ProductId; name: string; price: string }[] = [
  { id: 'lamp', name: 'Brass lamp', price: '₹1,240' },
  { id: 'throw', name: 'Cotton throw', price: '₹890' },
  { id: 'mug', name: 'Clay mug', price: '₹450' },
];

// Line of index.html each element of the bare page comes from, so it appears as it is typed.
const BARE_LINES = {
  title: 0,
  items: [
    [3, 4, 5],
    [8, 9, 10],
  ],
  total: 13,
} as const;

const TONE_CLASS: Record<Tone, string> = {
  plain: 'text-site-ink',
  error: 'text-site-error bg-site-error-soft',
  ok: 'text-site-success animate-[success-flash_1.4s_ease-out]',
};

function Lock() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0 text-site-success" aria-hidden>
      <rect x="2" y="5.5" width="8" height="5.5" rx="1" fill="currentColor" />
      <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function BrowserBar({ url, live }: { url: string; live: boolean }) {
  return (
    <div className="flex h-[34px] shrink-0 items-center gap-2 border-b border-zinc-300 bg-zinc-200 px-2.5">
      <span className="flex gap-1.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-zinc-400/70" />
        <span className="size-2.5 rounded-full bg-zinc-400/70" />
        <span className="size-2.5 rounded-full bg-zinc-400/70" />
      </span>
      <div className="flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white px-2.5">
        {live && <Lock />}
        <span
          className={`truncate font-site-mono text-[10.5px] ${live ? 'text-site-ink' : 'text-zinc-500'}`}
        >
          {url}
        </span>
      </div>
    </div>
  );
}

function BarePage({ lines, total }: { lines: number; total: string }) {
  const shown = (line: number) => line < lines;
  return (
    <div className="space-y-2 p-4 font-serif text-[13px] text-black">
      {shown(BARE_LINES.title) && <div className="text-[22px] font-bold">Nilaya</div>}
      {BARE_LINES.items.map(([name, price, button], i) => (
        <div key={i} className="space-y-1">
          {shown(name) && <div className="text-[16px] font-bold">{PRODUCTS[i].name}</div>}
          {shown(price) && <div>{PRODUCTS[i].price}</div>}
          {shown(button) && (
            <span className="inline-block rounded-sm border border-zinc-400 bg-zinc-100 px-1.5 font-sans text-[12px]">
              Add to cart
            </span>
          )}
        </div>
      ))}
      {shown(BARE_LINES.total) && <div>Total: {total}</div>}
    </div>
  );
}

function OrderPlaced({ total }: { total: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <div className="text-[15px] font-semibold text-site-ink">Order placed</div>
      <div className="text-[12px] text-site-muted">Saved to the database. Your order ID is</div>
      <div className="rounded-md bg-site-subtle px-2 py-1 font-site-mono text-[11.5px] text-site-ink">
        {ORDER_ID}
      </div>
      <div className="mt-1 text-[12px] text-site-body">
        Total <span className="font-semibold text-site-ink">{total}</span>
      </div>
    </div>
  );
}

type ShopFrame = Pick<
  PreviewFrame,
  'products' | 'badge' | 'total' | 'tone' | 'flash' | 'pressing' | 'placeOrder' | 'view'
>;

export function StyledShop({ frame }: { frame: ShopFrame }) {
  if (frame.view === 'order') return <OrderPlaced total={frame.total} />;
  const products = PRODUCTS.slice(0, frame.products);
  const pressed = 'scale-95 ring-4 ring-site-ink/15';
  return (
    <div className="flex flex-col text-site-ink">
      <div className="flex h-10 items-center justify-between border-b border-site-line px-3">
        <span className="text-[13px] font-semibold tracking-[0.2em]">NILAYA</span>
        <span className="flex items-center gap-1.5 text-[12px] text-site-body">
          Cart
          {frame.badge !== null && (
            <span className="grid h-[18px] min-w-[18px] place-items-center rounded-md bg-site-ink px-1 text-[10.5px] font-semibold text-white">
              {frame.badge}
            </span>
          )}
        </span>
      </div>

      <div
        className={`grid gap-[10px] p-3 ${products.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
      >
        {products.map((product) => (
          <div key={product.id} className="min-w-0 rounded-lg border border-site-line p-2">
            <div className="h-16 overflow-hidden rounded-md">
              <ProductArt id={product.id} />
            </div>
            <div className="mt-1.5 h-[18px] truncate text-[12px] font-medium leading-[18px]">
              {product.name}
            </div>
            <div className="h-4 text-[11.5px] leading-4 text-site-muted">{product.price}</div>
            <div
              className={`mt-1.5 h-6 rounded-md bg-site-ink text-center text-[11px] leading-6 text-white transition-transform duration-150 ${
                frame.pressing === product.id ? pressed : ''
              }`}
            >
              Add to cart
            </div>
          </div>
        ))}
      </div>

      <div className="mx-3 flex items-center justify-between gap-2 border-t border-site-line pt-2.5 text-[12.5px]">
        <span className="text-site-body">Total</span>
        <span className="flex items-center gap-2">
          <span
            key={frame.flash}
            className={`rounded-md px-1.5 py-0.5 font-semibold tabular-nums ${TONE_CLASS[frame.tone]}`}
          >
            {frame.total}
          </span>
          {frame.placeOrder && (
            <span
              className={`rounded-md border border-site-ink px-2 py-1 text-[11px] text-site-ink transition-transform duration-150 ${
                frame.pressing === 'order' ? pressed : ''
              }`}
            >
              Place order
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

export function ShopPage({ frame }: { frame: PreviewFrame }) {
  return (
    <div
      className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-white transition-opacity duration-200 ${
        frame.reloading ? 'opacity-25' : 'opacity-100'
      }`}
    >
      {frame.look === 'bare' ? (
        <BarePage lines={frame.htmlLines} total={frame.total} />
      ) : (
        <StyledShop frame={frame} />
      )}
    </div>
  );
}
