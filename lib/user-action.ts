import { browser } from 'wxt/browser';

/**
 * Tell the page that the user asked for this.
 *
 * Chrome lets a page speak only once the user has clicked or typed in it.
 * Someone who opens an article and goes straight to our toolbar button has
 * not, so speech was refused and nothing happened. Running a script in answer
 * to their click counts as that click on the page. The script does nothing.
 *
 * Call it before awaiting anything else, while the browser still counts the
 * event being handled as the user's.
 */
export async function passOnUserAction(tabId: number): Promise<void> {
  try {
    await browser.scripting.executeScript({ target: { tabId }, func: () => {} });
  } catch {
    // A page we cannot touch; whatever is asked of it next will say so.
  }
}
