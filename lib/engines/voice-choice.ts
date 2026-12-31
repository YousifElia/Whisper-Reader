/**
 * Which voice to read with, and what to say about the ones that go online.
 *
 * Some browsers list voices that are not on the computer: Google's in Chrome,
 * Microsoft's "Online" ones in Edge. To speak with one, the browser sends the
 * text to that company. That is a fair trade for a better voice, but only when
 * someone has chosen it, so nothing here ever picks one for them.
 */

import type { Voice } from './types';

export function baseTag(lang: string): string {
  return lang.toLowerCase().split('-')[0] ?? 'en';
}

/**
 * The on-device voice to start with: the calmest in this language, or failing
 * that the calmest there is. Null when the computer has none of its own, in
 * which case the user has to choose. Expects listVoices() order, calmest first.
 */
export function defaultVoice(voices: readonly Voice[], lang: string): Voice | null {
  const own = voices.filter((v) => v.localService);
  const base = baseTag(lang);
  return own.find((v) => baseTag(v.lang) === base) ?? own[0] ?? null;
}

/** The voice the user saved, online or not, or else the default. */
export function pickVoice(
  voices: readonly Voice[],
  savedId: string | null,
  lang: string,
): Voice | null {
  const saved = savedId ? voices.find((v) => v.id === savedId) : undefined;
  return saved ?? defaultVoice(voices, lang);
}

/** What choosing an online voice means, or null for one on this computer. */
export function onlineNotice(voice: Voice): string | null {
  if (voice.localService) return null;
  const company = /^(Google|Microsoft)\b/.exec(voice.name)?.[1] ?? 'the company that runs it';
  return `Online voice: your browser sends the text to ${company} to read it`;
}
