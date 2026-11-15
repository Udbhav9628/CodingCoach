'use client';

import { useState } from 'react';
import { LESSON_1_PATH } from '@coding-coach/content/invoice-page';
import { PRIMARY_LINK } from './Nav';

/**
 * The phone's main button. Lessons need a laptop, so on a phone we help the visitor get the link
 * there: the share sheet where there is one (AirDrop, mail, messages), otherwise a copied link.
 */
export function SendLink() {
  const [status, setStatus] = useState('');

  const send = async () => {
    const url = `${window.location.origin}${LESSON_1_PATH}`;
    if (navigator.share) {
      // Closing the share sheet rejects; there is nothing to do then.
      await navigator.share({ title: 'Coding Coach, lesson 1', url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Link copied. Open it on your laptop to start lesson 1.');
    } catch {
      setStatus(`Open ${url} on your laptop to start lesson 1.`);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={send} className={`${PRIMARY_LINK} h-11 px-5 text-[15px]`}>
        Send the link to my laptop
      </button>
      {/* Always rendered, so screen readers announce the message when it appears. */}
      <p role="status" className="text-[13px] text-site-muted empty:hidden">
        {status}
      </p>
    </div>
  );
}
