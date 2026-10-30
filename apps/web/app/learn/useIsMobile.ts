import { useEffect, useState } from 'react';

/** Below this width the learn page shows the desktop-only notice: code and product need to sit side by side. */
const DESKTOP_MIN_WIDTH = 1024;

/** Narrower than a laptop: the learn page switches to its mobile layout. */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < DESKTOP_MIN_WIDTH);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}
