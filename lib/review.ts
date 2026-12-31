/**
 * Asking for a review: once, quietly, and only after real use.
 *
 * A store listing with no ratings ranks low and persuades nobody, and the
 * people best placed to change that are the ones already listening. So the
 * reader counts reading sessions that went somewhere -- at least
 * SENTENCES_FOR_SESSION sentences heard on one page -- and after
 * SESSIONS_BEFORE_ASKING of them the toolbar popup shows one line asking for a
 * review. Either answer ends it: it is never shown again.
 *
 * Nothing leaves the device. The counter lives in storage.local, and the only
 * page this ever opens is the store's review page, when the user clicks the
 * link themselves.
 */

import { browser } from 'wxt/browser';

/** Enough to mean someone actually listened, not just pressed play. */
export const SENTENCES_FOR_SESSION = 10;

/** Three real sessions: enough to have an opinion worth sharing. */
export const SESSIONS_BEFORE_ASKING = 3;

export type ReviewOutcome = 'reviewed' | 'dismissed';

export interface ReviewState {
  readonly sessions: number;
  readonly outcome: ReviewOutcome | null;
}

export const INITIAL_REVIEW_STATE: ReviewState = { sessions: 0, outcome: null };

export function withSession(state: ReviewState): ReviewState {
  return { ...state, sessions: state.sessions + 1 };
}

export function shouldAsk(state: ReviewState): boolean {
  return state.outcome === null && state.sessions >= SESSIONS_BEFORE_ASKING;
}

const CHROME_REVIEWS =
  'https://chromewebstore.google.com/detail/gkfgemiolakcekfeaaaemdnkdbfclcmj/reviews';

/**
 * Where to leave a review, or null where there is no listing to send people
 * to yet. Only the Chrome build has one. Edge is checked by user agent as well,
 * because it can also install the Chrome build from the Chrome store.
 */
export function reviewUrl(userAgent: string, browserName: string): string | null {
  if (browserName !== 'chrome') return null;
  if (/\bEdg\//.test(userAgent)) return null;
  return CHROME_REVIEWS;
}

const KEY = 'reviewPrompt';

export async function loadReviewState(): Promise<ReviewState> {
  try {
    const stored = await browser.storage.local.get(KEY);
    return { ...INITIAL_REVIEW_STATE, ...(stored[KEY] as Partial<ReviewState> | undefined) };
  } catch {
    return INITIAL_REVIEW_STATE;
  }
}

/** Called once per page, when the reader has spoken enough of it. */
export async function recordReadingSession(): Promise<void> {
  try {
    const state = await loadReviewState();
    // Once answered there is nothing left to count towards.
    if (state.outcome !== null) return;
    await browser.storage.local.set({ [KEY]: withSession(state) });
  } catch {
    // Losing one count only delays the question.
  }
}

export async function setReviewOutcome(outcome: ReviewOutcome): Promise<void> {
  try {
    const state = await loadReviewState();
    await browser.storage.local.set({ [KEY]: { ...state, outcome } });
  } catch {
    // Worst case the question is asked once more.
  }
}
