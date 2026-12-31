import { describe, expect, it } from 'vitest';
import {
  INITIAL_REVIEW_STATE,
  SESSIONS_BEFORE_ASKING,
  reviewUrl,
  shouldAsk,
  withSession,
} from '../lib/review';

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';
const EDGE_UA = `${CHROME_UA} Edg/142.0.0.0`;

describe('when to ask for a review', () => {
  it('waits for real use before asking', () => {
    let state = INITIAL_REVIEW_STATE;
    for (let i = 1; i < SESSIONS_BEFORE_ASKING; i++) {
      state = withSession(state);
      expect(shouldAsk(state), `after ${i} sessions`).toBe(false);
    }
    expect(shouldAsk(withSession(state))).toBe(true);
  });

  it('never asks again once answered, either way', () => {
    const due = { sessions: SESSIONS_BEFORE_ASKING + 5, outcome: null };
    expect(shouldAsk(due)).toBe(true);
    expect(shouldAsk({ ...due, outcome: 'reviewed' })).toBe(false);
    expect(shouldAsk({ ...due, outcome: 'dismissed' })).toBe(false);
  });
});

describe('where the review link goes', () => {
  it('sends Chrome users to the Chrome Web Store reviews', () => {
    expect(reviewUrl(CHROME_UA, 'chrome')).toMatch(
      /^https:\/\/chromewebstore\.google\.com\/detail\/gkfgemiolakcekfeaaaemdnkdbfclcmj\/reviews$/,
    );
  });

  it('asks nothing in Edge, which runs the same package but has no listing to send people to', () => {
    expect(reviewUrl(EDGE_UA, 'chrome')).toBeNull();
  });

  it('asks nothing in the builds for stores with no listing yet', () => {
    expect(reviewUrl('Mozilla/5.0 (Windows NT 10.0; rv:140.0) Gecko/20100101 Firefox/140.0', 'firefox')).toBeNull();
    for (const browserName of ['edge', 'opera', 'safari']) {
      expect(reviewUrl(CHROME_UA, browserName), browserName).toBeNull();
    }
  });
});
