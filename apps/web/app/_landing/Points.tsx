/**
 * A row of short points, each a title and one line, in equal columns. The AI-era and outcome sections use
 * it, so they read the same way. The text is centred like the heading above it, so each point gets a short
 * mark of its own: a rule the width of the column, with centred words under it, read as an empty bar.
 */
export function Points({ items }: { items: readonly { title: string; body: string }[] }) {
  const columns = items.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3';
  return (
    <ul className={`mx-auto grid max-w-5xl gap-x-8 gap-y-10 ${columns}`}>
      {items.map((item) => (
        <li key={item.title} className="text-center">
          <span aria-hidden className="mx-auto block h-0.5 w-8 bg-ink" />
          <p className="mt-4 text-body font-semibold text-ink">{item.title}</p>
          <p className="mt-1 text-small text-secondary">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
