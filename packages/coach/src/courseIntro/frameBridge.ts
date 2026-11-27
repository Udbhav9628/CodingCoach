import type { IntroAction } from '@coding-coach/content';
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
  // Callers of `attached`, woken once the app attaches.
  private waiting = new Set<() => void>();

  attach(post: (message: object) => void) {
    this.post = post;
    this.waiting.forEach((wake) => wake());
    this.waiting.clear();
    return () => {
      if (this.post === post) this.post = null;
    };
  }

  /** Resolves true once the app is there to talk to, or false if it hasn't loaded within `ms`. For a demo on
   *  the lesson screen, where the app is only put up when the coach needs it. */
  attached(ms: number): Promise<boolean> {
    if (this.post) return Promise.resolve(true);
    return new Promise((resolve) => {
      const wake = () => {
        clearTimeout(timer);
        resolve(true);
      };
      const timer = setTimeout(() => {
        this.waiting.delete(wake);
        resolve(false);
      }, ms);
      this.waiting.add(wake);
    });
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

  /** Plays actions with the coach's cursor, the way a tour step does. Resolves true once the app reports
   *  them done, however long they take, and false if the app isn't there. */
  run(actions: IntroAction[], speed: number): Promise<boolean> {
    const key = `coach:${++this.seq}`;
    return new Promise((resolve) => {
      const done = (value: boolean) => {
        off();
        resolve(value);
      };
      const off = this.on((message) => {
        if (message.__intro === 'done' && message.key === key) done(true);
      });
      if (!this.send({ __intro: 'run', key, speed, actions })) done(false);
    });
  }

  /** Switches the app's stylesheet on or off, to show what CSS does by taking it away. */
  css(on: boolean) {
    this.send({ __intro: 'css', on });
  }

  /** Stops whatever the cursor is doing. */
  stop() {
    this.send({ __intro: 'stop' });
    this.send({ __intro: 'hide' });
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
