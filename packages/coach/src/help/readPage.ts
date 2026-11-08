import type { PageItem } from '@coding-coach/ai';
import { PAGE_TIMEOUT_MS } from '../constants';

let seq = 0;

/** Ask the running app what it shows. The preview is sandboxed, so this is a
 *  message there and back. Resolves empty if the app doesn't answer (it has
 *  crashed, or is mid-reload): no answer is better than a wrong one. */
export function readPage(frame: HTMLIFrameElement | null): Promise<PageItem[]> {
  const win = frame?.contentWindow;
  if (!win) return Promise.resolve([]);
  const id = `page-${++seq}`;
  return new Promise((resolve) => {
    const done = (items: PageItem[]) => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      resolve(items);
    };
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (e.source !== win || !d?.__coach || d.type !== 'page' || d.id !== id) return;
      done(Array.isArray(d.items) ? d.items : []);
    };
    const timer = setTimeout(() => done([]), PAGE_TIMEOUT_MS);
    window.addEventListener('message', onMessage);
    win.postMessage({ __coachCmd: true, type: 'page', id }, '*');
  });
}
