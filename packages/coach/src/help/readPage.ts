import type { PageItem } from '@coding-coach/ai';
import { PAGE_READ_TRIES, PAGE_TIMEOUT_MS } from '../constants';

let seq = 0;

export interface PageRead {
  /** Every element with an id, and what it shows. */
  items: PageItem[];
  /** The words the page shows, top to bottom. */
  text: string;
}

/** One ask of one frame: what its page shows, or null if it doesn't answer in time. */
function askFrame(frame: HTMLIFrameElement | null): Promise<PageRead | null> {
  const win = frame?.contentWindow;
  if (!win) return Promise.resolve(null);
  const id = `page-${++seq}`;
  return new Promise((resolve) => {
    const done = (read: PageRead | null) => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      resolve(read);
    };
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (e.source !== win || !d?.__coach || d.type !== 'page' || d.id !== id) return;
      done({
        items: Array.isArray(d.items) ? d.items : [],
        text: typeof d.text === 'string' ? d.text : '',
      });
    };
    const timer = setTimeout(() => done(null), PAGE_TIMEOUT_MS);
    window.addEventListener('message', onMessage);
    win.postMessage({ __coachCmd: true, type: 'page', id }, '*');
  });
}

/** What the learner's page shows, or null if it can't be read. The frame is remounted on every reload, so
 *  an ask can land on one that is going away, or on a page still loading: each try asks the frame there is
 *  then. Null is never a blank page: no answer beats a wrong one. */
export async function readPage(frame: () => HTMLIFrameElement | null): Promise<PageRead | null> {
  for (let i = 0; i < PAGE_READ_TRIES; i++) {
    const read = await askFrame(frame());
    if (read) return read;
  }
  return null;
}
