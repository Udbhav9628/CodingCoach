'use client';

import { useState } from 'react';
import { SITE_NAME } from '@coding-coach/content/constants';
import { buttonClass } from '@coding-coach/ui';

/**
 * Lessons need a laptop, so on a phone we help the learner get the link there: the share sheet
 * where there is one (AirDrop, mail, messages), otherwise a copied link. `goal` finishes the
 * sentence "Open it on your laptop to …".
 */
export function SendLink({ path, goal }: { path: string; goal: string }) {
  const [status, setStatus] = useState('');

  const send = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) {
      // Closing the share sheet rejects; there is nothing to do then.
      await navigator.share({ title: SITE_NAME, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(`Link copied. Open it on your laptop to ${goal}.`);
    } catch {
      setStatus(`Open ${url} on your laptop to ${goal}.`);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={send} className={buttonClass('primary')}>
        Send the link to my laptop
      </button>
      {/* Always rendered, so screen readers announce the message when it appears. */}
      <p role="status" className="text-small text-secondary empty:hidden">
        {status}
      </p>
    </div>
  );
}
