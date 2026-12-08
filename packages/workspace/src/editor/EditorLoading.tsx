'use client';

import { useEffect, useState } from 'react';
import { loader } from '@monaco-editor/react';
import { Button, LoadingIcon } from '@coding-coach/ui';
import {
  EDITOR_FAILED,
  EDITOR_LOADING,
  EDITOR_SLOW,
  EDITOR_SLOW_MS,
  EDITOR_GIVE_UP_MS,
  MONACO_VS_PATH,
} from '../constants';

// From this site, not the library's default CDN, which once left the editor loading for good.
loader.config({ paths: { vs: MONACO_VS_PATH } });

/** What the editor pane shows until Monaco is in: a loader, a "still loading" line when it is slow, and a
 *  reload when it failed or never arrived. The loader can't retry in place (it keeps its first attempt),
 *  so the way back is a page reload; the learner's files are saved, so nothing is lost. */
export function EditorLoading() {
  const [phase, setPhase] = useState<'loading' | 'slow' | 'failed'>('loading');

  useEffect(() => {
    const load = loader.init();
    load.catch((e: { type?: string }) => {
      if (e?.type !== 'cancelation') setPhase('failed');
    });
    const slow = setTimeout(() => setPhase((p) => (p === 'loading' ? 'slow' : p)), EDITOR_SLOW_MS);
    const giveUp = setTimeout(() => setPhase('failed'), EDITOR_GIVE_UP_MS);
    return () => {
      clearTimeout(slow);
      clearTimeout(giveUp);
      load.cancel();
    };
  }, []);

  if (phase === 'failed') {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-6 text-center">
        <p className="text-small text-code-text">{EDITOR_FAILED}</p>
        <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </div>
    );
  }
  return (
    <div role="status" className="flex items-center gap-2 text-small text-code-text-muted">
      <LoadingIcon className="size-4 animate-spin" />
      {phase === 'slow' ? EDITOR_SLOW : EDITOR_LOADING}
    </div>
  );
}
