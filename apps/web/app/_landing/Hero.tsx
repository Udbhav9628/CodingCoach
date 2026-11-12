import { HeroCopy } from './HeroCopy';
import { HeroStage } from './HeroStage';
import { PhoneDemo } from './PhoneDemo';
import { SendLink } from './SendLink';

/** A laptop gets the scroll-driven stage. A phone has no room for it: copy, then the phone demo. */
export function Hero() {
  return (
    <section>
      <div className="hidden lg:block">
        <HeroStage />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:hidden">
        <HeroCopy actions={<SendLink />} />
        <div className="mt-8">
          <PhoneDemo />
        </div>
      </div>
    </section>
  );
}
