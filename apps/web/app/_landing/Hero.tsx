import Link from 'next/link';
import { LESSON_1_PATH } from '@coding-coach/content/order-page';
import { HeroDemo } from './HeroDemo';
import { PRIMARY_LINK } from './Nav';
import { PhoneDemo } from './PhoneDemo';
import { SendLink } from './SendLink';

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
      <h1 className="max-w-[1000px] text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-site-ink sm:text-[42px]">
        Stop watching tutorials. Learn full-stack development by building your own app.
      </h1>
      <p className="mt-4 text-[17px] leading-[1.5] text-site-body sm:text-[18px]">
        A coach that knows where you get stuck helps you build it, from your first line of HTML to a
        live app online.
      </p>
      <div className="mt-6">
        <div className="hidden flex-wrap items-center gap-x-5 gap-y-3 lg:flex">
          <Link href={LESSON_1_PATH} className={`${PRIMARY_LINK} h-11 px-5 text-[15px]`}>
            Start lesson 1
          </Link>
          <span className="text-[14px] text-site-muted">
            It runs in your browser, so there is nothing to install.
          </span>
        </div>
        <div className="lg:hidden">
          <SendLink />
        </div>
      </div>

      <div className="mt-8">
        <div className="hidden lg:block">
          <HeroDemo />
        </div>
        <div className="lg:hidden">
          <PhoneDemo />
        </div>
      </div>
    </section>
  );
}
