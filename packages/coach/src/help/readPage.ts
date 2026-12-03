import type { PageItem } from '@coding-coach/ai';
import { PAGE_TIMEOUT_MS } from '../constants';

let seq = 0;

export interface PageRead {
  /** Every element with an id, and what it shows. */
  items: PageItem[];
  /** The words the page shows, top to bottom. */
  text: string;
}

// Resolves empty if the app doesn't answer (crashed, or mid-reload): no answer beats a wrong one.
export function readPage(frame: HTMLIFrameElement | null): Promise<PageRead> {
  const win = frame?.contentWindow;
  if (!win) return Promise.resolve({ items: [], text: '' });
  const id = `page-${++seq}`;
  return new Promise((resolve) => {
    const done = (read: PageRead) => {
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
    const timer = setTimeout(() => done({ items: [], text: '' }), PAGE_TIMEOUT_MS);
    window.addEventListener('message', onMessage);
    win.postMessage({ __coachCmd: true, type: 'page', id }, '*');
  });
}
