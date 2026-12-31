# Privacy Policy — Whisper Reader

**Last updated: 31 December 2026** (applies to version 0.2.2 and later)

## The short version

Whisper Reader does not collect, sell or share any data, and it makes no
network requests of its own. It starts with a voice that is on your computer,
and then everything happens on your own device.

There is one exception, and it is yours to make: if you choose an **online
voice**, your browser sends the text being read to the company that provides
that voice. See [Online voices](#online-voices).

## What the extension accesses

When you activate Whisper Reader on a page — by clicking its toolbar icon,
pressing its keyboard shortcut, or using its right-click menu — it reads the
visible text of that page so it can speak it aloud and highlight along.

That text is used only to produce speech, in the moment, in your browser. It is
never sent to the developer. Speech is produced by your browser's own built-in
`speechSynthesis` feature, using a voice installed on your computer unless you
choose an online one.

Whisper Reader has no access to any page until you activate it there. It requests
no permanent access to any website.

## Online voices

Some browsers also offer voices that are not on your computer, such as Google's
in Chrome and Microsoft's in Edge. Whisper Reader marks these as online wherever
it lists them, and never selects one for you.

If you choose one, your browser sends each sentence to that company as it is
read, so the company can turn it into speech. That happens between your browser
and the company, under the company's own privacy policy. The developer of
Whisper Reader is not involved and receives nothing. To stop it, choose any
voice that is not marked online.

## What is stored, and where

All storage is local to your browser. None of it is transmitted to the
developer or to anyone else, because the extension has no server and makes no
requests.

**Your preferences** — reading speed, pitch, volume, chosen voice, pacing
preset, light/dark choice, highlight style, whether to highlight each word,
and the player's
size and position.

These use your browser's built-in extension sync, so they follow your own
browser profile across your own devices, in the same way your bookmarks do.
They contain no page addresses and no page text. The developer cannot see them.

**Your place in a page** — so that returning to a long article puts you back
where you stopped. For each page you have read, this stores the page address
(without query strings or fragments), the sentence you had reached, and when it
was saved. It is capped at the 150 most recent pages, oldest dropped first.

This never leaves your device. Pressing Stop deletes the entry for that page.
Removing the extension deletes all of it.

**Voice capabilities** — which of your installed voices report word positions,
so the extension can tell you honestly which ones support word-by-word
highlighting. This is a list of voice names only, stored on the device.

**How your browser handles speed** — a single true/false answer recorded the
first time the extension runs, noting whether this browser's speech engine
offers a continuous reading speed or a fixed set of steps. It is measured by
timing two silent test phrases, and it is used to decide which speeds the
slider should offer. No page is involved and nothing is sent anywhere.

**Whether setup has been completed** — a single flag, so the welcome page does
not open again every time.

**Whether to ask for a review** — a count of how many pages you have listened
to (only the number, never which pages), and whether you have answered the
one-time review request. After a few pages, the toolbar menu asks once whether
you would leave a review; either answer ends it.

## What the extension does not do

- No analytics, telemetry, crash reporting or usage statistics
- No accounts, sign-in or identifiers of any kind
- No advertising, and no data sold or shared with anyone
- No remote code: all code is contained in the published package
- No network connections of its own. The only web page it ever opens is the
  Chrome Web Store's review page, and only when you click "Leave a review"
- No choosing an online voice for you

## Permissions

- **activeTab** and **scripting** — to read and speak the page you activate it
  on. Access is granted only for that tab, only when you act, and is not
  retained.
- **storage** — for the preferences and reading positions described above.
- **contextMenus** — for the "Read this page" and "Read selection" right-click
  entries.

The extension requests no host permissions, so it has no standing access to any
website.

## Changes

If this policy ever changes, the updated version will be published here and the
date above will change.

## Contact

Questions about this policy can be sent to the address on the extension's
Chrome Web Store listing.
