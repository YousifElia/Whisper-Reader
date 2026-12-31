import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = (message: unknown, sender: object, sendResponse: (reply: unknown) => void) => unknown;

let listener: Listener;
let messaging: typeof import('../lib/messaging');

beforeEach(async () => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: { onMessage: { addListener: (l: Listener) => (listener = l) } },
  });
  messaging = await import('../lib/messaging');
});
afterEach(() => vi.unstubAllGlobals());

describe('answering messages', () => {
  // Chromium before 148 ignores a returned promise, so `true` plus
  // sendResponse is the only reply that arrives in every browser.
  it('returns true and replies through sendResponse', async () => {
    messaging.answerCommands(async () => ({ present: false }));
    const reply = new Promise((resolve) => {
      expect(listener(messaging.wrap({ type: 'getStatus' }), {}, resolve)).toBe(true);
    });
    expect(messaging.unwrap(await reply)).toEqual({ present: false });
  });

  it('still replies when the handler fails, so the sender is not left waiting', async () => {
    messaging.answerCommands(async () => {
      throw new Error('tab closed');
    });
    const reply = new Promise((resolve) => {
      listener(messaging.wrap({ type: 'getStatus' }), {}, resolve);
    });
    expect(messaging.unwrap(await reply)).toBeNull();
  });

  it('leaves messages that are not ours alone', () => {
    messaging.answerCommands(async () => ({ present: false }));
    expect(listener({ hello: 1 }, {}, () => {})).toBeUndefined();
  });
});
