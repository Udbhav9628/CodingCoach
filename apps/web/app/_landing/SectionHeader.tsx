/** A section's heading, centred, with an optional small label above and one line under it. Every
 *  section below the hero opens with one, so the page reads the same way all the way down. */
export function SectionHeader({
  id,
  label,
  heading,
  sub,
}: {
  id: string;
  label?: string;
  heading: string;
  sub?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {label && <p className="text-small font-medium text-secondary">{label}</p>}
      <h2
        id={id}
        className={`text-balance text-section font-bold tracking-heading text-ink ${label ? 'mt-2' : ''}`}
      >
        {heading}
      </h2>
      {sub && <p className="mt-3 text-body-lg text-secondary">{sub}</p>}
    </div>
  );
}
