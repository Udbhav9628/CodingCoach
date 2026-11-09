import type { PageItem } from '@coding-coach/ai';
import { PAGE_TIMEOUT_MS } from '../constants';

let seq = 0;

// Resolves empty if the app doesn't answer (crashed, or mid-reload): no answer beats a wrong one.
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
