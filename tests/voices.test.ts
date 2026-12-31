import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Chrome's cold start, as timed on Windows: nothing, then the 19 online
 * voices, then the computer's own a moment later.
 */
const voice = (name: string, localService: boolean) =>
  ({ voiceURI: name, name, lang: 'en-US', localService, default: false }) as SpeechSynthesisVoice;
const ONLINE = voice('Google US English', false);
const LOCAL = voice('Microsoft Zira - English (United States)', true);

class FakeSynth extends EventTarget {
  list: SpeechSynthesisVoice[] = [];
  spoken: SpeechSynthesisUtterance[] = [];
  cancel() {}
  speak(utterance: SpeechSynthesisUtterance) {
    this.spoken.push(utterance);
  }
  getVoices() {
    return this.list;
  }
  report(...list: SpeechSynthesisVoice[]) {
    this.list = list;
    this.dispatchEvent(new Event('voiceschanged'));
  }
}

let synth: FakeSynth;
let engine: typeof import('../lib/engines/webspeech');

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  synth = new FakeSynth();
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      voice = null;
      constructor(readonly text: string) {}
    },
  );
  engine = await import('../lib/engines/webspeech');
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const names = async (p: Promise<{ name: string }[]>) => (await p).map((v) => v.name).sort();

describe('waiting for voices', () => {
  it('answers at once when an on-device voice is already there', async () => {
    synth.list = [ONLINE, LOCAL];
    expect(await names(engine.webSpeechEngine.listVoices())).toEqual([ONLINE.name, LOCAL.name]);
  });

  it('does not settle for the online voices that Chrome reports first', async () => {
    const listed = names(engine.webSpeechEngine.listVoices());
    synth.report(ONLINE);
    await vi.advanceTimersByTimeAsync(100);
    synth.report(ONLINE, LOCAL);
    expect(await listed).toEqual([ONLINE.name, LOCAL.name]);
  });

  it('uses the online voices when the computer has none of its own', async () => {
    const listed = names(engine.webSpeechEngine.listVoices());
    synth.report(ONLINE);
    await vi.advanceTimersByTimeAsync(1500);
    expect(await listed).toEqual([ONLINE.name]);
  });

  it('reports voices that arrive after it stopped waiting', async () => {
    const first = names(engine.webSpeechEngine.listVoices());
    await vi.advanceTimersByTimeAsync(1500);
    expect(await first).toEqual([]);

    const changed = vi.fn();
    const stop = engine.onVoicesChanged(changed);
    synth.report(LOCAL);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(await names(engine.webSpeechEngine.listVoices())).toEqual([LOCAL.name]);

    stop();
    synth.report(LOCAL, ONLINE);
    expect(changed).toHaveBeenCalledTimes(1);
  });
});

/**
 * Speaking without naming a voice lets the browser choose one, and Chrome may
 * choose Google's, which sends the text to Google.
 */
describe('never leaving the voice to the browser', () => {
  const say = (id: string | null, onError = vi.fn()) => {
    engine.webSpeechEngine.speak(
      {
        text: 'Hello.',
        voice: id === null ? null : ({ id, name: id, lang: 'en-US' } as never),
        rate: 1,
        pitch: 1,
        volume: 1,
        lang: 'en-GB',
      },
      { onError },
    );
    return onError;
  };

  it('uses an on-device voice when none was given', () => {
    synth.list = [ONLINE, LOCAL];
    say(null);
    expect(synth.spoken.map((u) => u.voice)).toEqual([LOCAL]);
  });

  it('uses an on-device voice when the saved one has gone', () => {
    synth.list = [ONLINE, LOCAL];
    say('Some voice that was uninstalled');
    expect(synth.spoken.map((u) => u.voice)).toEqual([LOCAL]);
  });

  it('uses an online voice that was chosen', () => {
    synth.list = [ONLINE, LOCAL];
    say(ONLINE.voiceURI);
    expect(synth.spoken.map((u) => u.voice)).toEqual([ONLINE]);
  });

  it('says so instead of speaking when only online voices exist and none was chosen', async () => {
    synth.list = [ONLINE];
    const onError = say(null);
    await vi.advanceTimersByTimeAsync(0);
    expect(synth.spoken).toEqual([]);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'no-voice' }));
  });
});
