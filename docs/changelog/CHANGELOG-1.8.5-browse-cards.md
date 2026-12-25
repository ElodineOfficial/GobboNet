# 1.8.5: BROWSE CARDS, character sites inside GobboNet

## What changed

CAST has a **BROWSE CARDS** button above IMPORT CARD. It opens a large
window inside GobboNet showing a character card site, so finding a
character doesn't mean leaving GobboNet.

- **You pick the site.** The first time, the window offers **AI Character
  Cards** (a moderated hub with SFW and NSFW badges) and **Character
  Tavern** (a large searchable library). Tabs at the top switch between
  them, and the device remembers the one used last. Chub and Pygmalion
  aren't offered: they don't let their pages be shown inside another page.
- **It is the site itself.** Its own search, sign-in, rules and age checks.
  GobboNet uses no API, keeps or hosts no card list, and asks the site for
  nothing by itself: the window loads the site only while it is open, and
  empties it when it closes.
- **Bringing a card in.** Download the card with the site's own button. Then
  drop the file on the bar under the window, or press **IMPORT CARD** there
  (several files at once work). It goes through the same importer as CAST's
  IMPORT CARD, so a card's code arrives switched off. **REVIEW IT** closes the
  window onto the character's editor.
- **Safe by construction.** The site runs in a sandboxed frame: it can sign
  in, show its own pop-ups and download, but cannot move GobboNet's page
  away, and it isn't told GobboNet's address.
- **OPEN IN NEW TAB** opens the same site in its own tab, for browsers
  (Safari, Firefox) that keep a sign-in from working inside another page. If
  the site shows nothing after 15 seconds, the window says so and points
  there.
- **Escape** closes the browse window and leaves CAST open. On a phone the
  window fills the screen.

Privacy Status says what BROWSE CARDS does. The Informant's notes say where
it is; press UPDATE on its tile in DEFAULT CHARACTERS to get them.

## Files

- js/35-browse-cards.js (new).
- chat.html: the BROWSE CARDS button in CAST, the window, the script tag, a
  line in Privacy Status.
- css/05-modals.css: the window.
- default-characters.json (Informant), README.md.
- tests/test-browse-cards.mjs (new, 61 checks).
