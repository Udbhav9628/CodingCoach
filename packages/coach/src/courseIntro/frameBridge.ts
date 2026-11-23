import { SNAPSHOT_WAIT_MS } from './constants';

interface FrameMessage {
  __intro: string;
  [key: string]: unknown;
}

interface Snapshot {
  state: unknown;
  reads: { selector: string; visible: boolean; text: string }[];
}

/** The coach's line to the app frame when it acts on its own, outside the scripted steps: it sends commands
 *  in, and a snapshot waits for what the app reports back. `AppFrame` attaches it once the app has loaded and passes
 *  every message from the app through it. */
export class FrameBridge {
  private post: ((message: object) => void) | null = null;
  private listeners = new Set<(message: FrameMessage) => void>();
  private seq = 0;

  attach(post: (message: object) => void) {
    this.post = post;
    return () => {
      if (this.post === post) this.post = null;
    };
  }

  receive(message: FrameMessage) {
    this.listeners.forEach((listener) => listener(message));
  }

  on(listener: (message: FrameMessage) => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  send(message: object): boolean {
    if (!this.post) return false;
    this.post(message);
    return true;
  }

  point(selector: string | null, finger = false) {
    // The tour's cursor is left wherever its last step was; pointing elsewhere with it still there reads as two hands.
    if (selector) this.send({ __intro: 'hide' });
    this.send({ __coachCmd: true, type: 'point', selector, finger });
  }

  /** The app's state and what the given selectors show. Null if the app doesn't answer in time. */
  snapshot(selectors: string[] = []): Promise<Snapshot | null> {
    const id = ++this.seq;
    return new Promise((resolve) => {
      const done = (value: Snapshot | null) => {
        off();
        clearTimeout(timer);
        resolve(value);
      };
      const off = this.on((message) => {
        if (message.__intro === 'snapshot' && message.id === id)
          done({ state: message.state, reads: (message.reads as Snapshot['reads']) ?? [] });
      });
      const timer = setTimeout(() => done(null), SNAPSHOT_WAIT_MS);
      if (!this.send({ __intro: 'snapshot', id, selectors })) done(null);
    });
  }
}
