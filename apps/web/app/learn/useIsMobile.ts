import { useEffect, useState } from 'react';
import { DESKTOP_MIN_WIDTH } from '../constants';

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
