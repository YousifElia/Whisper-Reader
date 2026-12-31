import { describe, expect, it } from 'vitest';
import { defaultVoice, onlineNotice, pickVoice } from '../lib/engines/voice-choice';
import type { Voice } from '../lib/engines/types';

const voice = (name: string, lang: string, localService: boolean, calmScore: number): Voice => ({
  id: name,
  name,
  lang,
  engineId: 'webspeech',
  localService,
  calmScore,
  wordTimings: 'unknown',
});

// listVoices() order: calmest first, which on Windows puts Google's ahead.
const GOOGLE_UK = voice('Google UK English Female', 'en-GB', false, 84);
const GOOGLE_US = voice('Google US English', 'en-US', false, 84);
const GOOGLE_FR = voice('Google français', 'fr-FR', false, 70);
const DAVID = voice('Microsoft David', 'en-US', true, 38);
const HORTENSE = voice('Microsoft Hortense', 'fr-FR', true, -1);
const WINDOWS = [GOOGLE_UK, GOOGLE_US, GOOGLE_FR, DAVID, HORTENSE];

describe('the voice nobody chose', () => {
  it('is on the computer even when an online one ranks higher', () => {
    expect(defaultVoice(WINDOWS, 'en-GB')).toBe(DAVID);
    expect(defaultVoice(WINDOWS, 'fr')).toBe(HORTENSE);
  });

  it('stays on the computer when only online voices speak the language', () => {
    expect(defaultVoice([GOOGLE_FR, DAVID], 'fr-FR')).toBe(DAVID);
  });

  it('is nobody when the computer has no voice of its own', () => {
    expect(defaultVoice([GOOGLE_UK, GOOGLE_FR], 'en')).toBeNull();
    expect(pickVoice([GOOGLE_UK], null, 'en')).toBeNull();
  });

  it('is what a saved voice falls back to once it is gone', () => {
    expect(pickVoice(WINDOWS, 'Microsoft Eva', 'en-US')).toBe(DAVID);
  });
});

describe('a voice the user chose', () => {
  it('is used, online or not', () => {
    expect(pickVoice(WINDOWS, GOOGLE_UK.id, 'en-US')).toBe(GOOGLE_UK);
  });
});

describe('the online notice', () => {
  it('names who receives the text', () => {
    expect(onlineNotice(DAVID)).toBeNull();
    expect(onlineNotice(GOOGLE_UK)).toContain('to Google');
    expect(
      onlineNotice(voice('Microsoft Aria Online (Natural)', 'en-US', false, 94)),
    ).toContain('to Microsoft');
  });
});
