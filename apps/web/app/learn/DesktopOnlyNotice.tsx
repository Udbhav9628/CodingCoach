import Link from 'next/link';
import { buttonClass, LaptopIcon, Tag } from '@coding-coach/ui';
import { SendLink } from '../SendLink';

/**
 * The editor needs the code and the page side by side, and a phone has no room for both. So on a
 * phone the lesson stops here and helps the learner carry the same link to a laptop.
 */
export function DesktopOnlyNotice({ label, path }: { label: string; path: string }) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-ivory px-6 py-12">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6">
        <span className="grid size-12 place-items-center rounded-card bg-butter-pale text-ink">
          <LaptopIcon className="size-6" aria-hidden />
        </span>
        <div className="flex flex-col items-start gap-3">
          <Tag>{label}</Tag>
          <h1 className="text-section font-bold tracking-heading text-ink">
            This one needs a laptop
          </h1>
          <p className="text-body text-secondary">
            You&apos;ll write code on one side and watch the page change on the other. A phone has
            no room for both, so pick it up on a laptop or desktop.
          </p>
        </div>
        <SendLink path={path} goal="pick up where you are" />
        <Link href="/" className={`${buttonClass('quiet')} self-start text-small`}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
