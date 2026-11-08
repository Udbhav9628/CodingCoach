import { useCallback, useRef, useState } from 'react';
import { STRUGGLE_AFTER } from '../constants';

/** The same error on load after load is a learner who is stuck, not one still working it out.
 *  Call `loadStarted` when the preview reloads, `errorSeen` for each error it reports and
 *  `loadReady` when it says it is ready. */
export function useErrorStreak() {
  const [struggling, setStruggling] = useState(false);
  const streak = useRef({ message: '', count: 0 });
  // A page that throws partway still reports ready, so without this it would wipe its own streak.
  const errorThisLoad = useRef(false);

  const loadStarted = useCallback(() => {
    errorThisLoad.current = false;
  }, []);

  const errorSeen = useCallback((message: string) => {
    if (errorThisLoad.current) return;
    errorThisLoad.current = true;
    const count = streak.current.message === message ? streak.current.count + 1 : 1;
    streak.current = { message, count };
    setStruggling(count >= STRUGGLE_AFTER);
  }, []);

  const loadReady = useCallback(() => {
    if (errorThisLoad.current) return;
    streak.current = { message: '', count: 0 };
    setStruggling(false);
  }, []);

  return { struggling, loadStarted, errorSeen, loadReady };
}
