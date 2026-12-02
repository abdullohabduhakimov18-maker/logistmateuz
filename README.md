# LogistMate — React version

LogistMate as one React (Vite) app with hash routing: 12 pages, including the pages captured from logistmate.uz, the Academy, a State Match game, the Long Haul trucking game and a typing test.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (deploy anywhere)
```

## Menu and routes

| Menu | Pages (`#/slug`) |
|---|---|
| Home | `home` (landing page, `src/components/Home.jsx`) |
| Learn | `academy` (Academy: How to become), `dictionary` (Glossary), `dictionary-terms` (All Terms), `dictionary-abbreviations` |
| Tests | `tests` |
| Tools | `truck-types`, `map` (Map & Time Zones), `tolls` |
| Games | `mapping-game` (State Match), `trucking-game`, `typing-game` (Typing Test) |
| News | `news` |
| Account (right of the menu) | `signin`, `signup`, `profile` |

The menu is defined in `NAV` in `src/routes.js`. Every page shows the navbar.

## Structure

```
src/
  main.jsx              entry
  App.jsx               layout + current page
  router.js             tiny hash router (useRoute / navigate)
  routes.js             page registry, nav menu, button→route wiring
  components/Navbar.jsx React navbar: dropdowns, active state, mobile menu
  components/PageView.jsx renders a page + wires its buttons/cards
  components/MappingGame.jsx the State Match game (fully interactive)
  components/Academy.jsx     Logistmate Academy, embedded in an iframe
  pages/academy-html.js      the academy page itself (edit this file to change it)
  components/TruckingGame.jsx Long Haul trucking game, embedded in an iframe
  pages/trucking-game-html.js GENERATED bundle of games/long-haul (npm run build:game)
games/long-haul/        the trucking game's TypeScript + three.js source
scripts/build-trucking-game.mjs  bundles the game (three.js included) into one page
  data/usStates.js      state outlines, names, capitals
  pages/*.js            page markup captured from the live site
  styles/site.css       the site's Tailwind CSS, merged across pages
  styles/app.css        styles for the React navbar menus
  media.js              image path helper
public/media/           images and fonts (deduplicated)
```

## What works inside the pages

`src/enhancements.js` restores the behaviour the original site had in its own JavaScript:
dictionary letter jumps, tabs, live search and Copy buttons. Buttons that lead to other pages are mapped in `BUTTON_ROUTES` / `CARD_ROUTES`
(`src/routes.js`).

## What's static

Page content is the site's rendered HTML. Two pages show their first screen but their tools
don't run: the interactive time-zone map (Map & Time Zones) and the 3D truck viewer and quiz
(Truck Types). To make a page interactive, replace
its `pages/<slug>.js` with a real component and point its entry in `routes.js` at it.

## State Match game (`#/mapping-game`)

Fully working React component. Pick a mode, press **O'yinni boshlash**, and go through all 51 (50 states + DC) in random order:

- **Nomiga qarab** – click the named state on the map
- **Qisqartma (Abbr)** – click the state for an abbreviation
- **Poytaxtiga qarab** – click the state for a capital
- **Nomini yozish** – type the name of the highlighted state

The game's text follows the site language (`src/i18n.js`, English); Uzbek strings are included.
The map hides state labels in every mode until each state is answered (all labels show at the end).
Correct answers turn green, misses turn red; a timer and score run until the end screen.

## Academy (`#/academy`)

"Start learning" on the home page and **Academy** in the menu open Logistmate Academy:
six career tracks (Dispatcher, Updater, Driver Recruiter, Fleet Specialist, Accounting Specialist,
ELD & HOS) with lessons, calculators, a US freight map and quizzes. It is a standalone page, so it runs in
an iframe and keeps its own menu and routing. Edit `src/pages/academy-html.js` to change it.

## Trucking Game (`#/trucking-game`)

**Tools → Trucking Game** opens *Long Haul*, a 3D trucking career game (three.js r160) set around Denver.
Its source is in `games/long-haul/` (see its README for controls and the map). The site loads a prebuilt,
self-contained copy from `src/pages/trucking-game-html.js`; after changing the game, rebuild it:

```bash
npm install
npm run build:game
```

The game saves career progress and sound settings in the browser's local storage.

## Typing Test (`#/typing-game`)

A minimalist typing test in the style of monkeytype (`src/components/TypingGame.jsx`). Pick a 30- or 60-second
test and type logistics vocabulary (`src/data/typingWords.js`). Results show WPM, raw speed, accuracy,
consistency, character counts and a speed chart; personal bests are saved in the browser.
Shortcuts: Esc (or Tab) starts a new test, Ctrl+Backspace deletes a word.

## Languages (EN / РУ / UZ)

The switcher in the navbar changes the site language; the choice is remembered in the browser
(`src/i18n/index.js`). Translated: the menu, the home page (`Home.jsx`), sign in/up and the profile (`src/i18n/accountText.js`), the captured pages' text (Russian and Uzbek taken from logistmate.uz,
with its Uzbek converted to standard Latin spelling), the News page interface, the State Match game and the typing test.
Like the live site, the other captured pages, the Academy and the trucking game stay in English.
Add page translations to `src/i18n/homeText.js` (English text → [Russian, Uzbek]).

## Theme

The whole site uses the light theme; the Academy is pinned to light even
when the computer is in dark mode.

Text is kept neutral (dark for headings, slate for body): `neutralizeTextColours()` in
`src/enhancements.js` converts coloured and gradient text on captured pages, and the React pages use
neutral text classes. Coloured backgrounds, buttons and icons are unchanged; wrong letters in the typing
test stay red.

## Truck types (`#/truck-types`)

`src/components/TruckTypes.jsx` shows the equipment types that have a real photo: dry van, reefer, flatbed, step deck, tanker and box truck (`public/media/truck_*.jpg`). Data is in `src/data/trucks.js` (en/ru/uz).

`ALL_TRUCKS` also has notes for RGN/lowboy, Conestoga, intermodal container, hotshot, car hauler and power only. Give one a `photo` and it appears on the page.

Each shown type has a details panel:
- specs: length, inside size, payload, pallets, loading, licence
- typical freight, pros and cons, and a dispatcher tip

The page also has a comparison table, a "Which trailer do I need?" question helper, and the federal axle and gross weight limits marked on the dry van photo.

## Map & time zones (`#/map`)

`src/components/MapZones.jsx` has five working sections, with zones in `src/data/timeZones.js`:
1. **Time zones:** a coloured map, a live clock per zone (click one to highlight its states) and a split-states highlight.
2. **State names.**
3. **Postal codes.**
4. **State capitals:** click a state or search.
5. **Live clocks & table:** every state's local time, ticking.

A switch shows one section at a time or all five, and the clocks can be 12- or 24-hour.

## Tests (`#/tests`, `#/tests/<id>`)

`src/components/Tests.jsx` offers 12 tests built from the Learn content (`src/data/tests.js`):
- **Academy tracks (one test each):** Dispatcher, Updater, Driver Recruiter, ELD & HOS, Fleet Specialist and Accounting Specialist. These use the Academy's own 47 check questions (`src/data/academyQuiz.js`), including calculation questions where the user types a number.
- **Glossary terms and abbreviations:** generated from the 226-entry glossary (`src/data/glossary.js`), with a fresh mix of 15 questions on every attempt.
- **Truck types & DOT limits, Tolls, and US time zones:** written from the Tools pages.
- **Final exam:** 30 questions drawn from all of the above.

Every test is in English, Russian and Uzbek (`academyQuizI18n.js`, `glossaryI18n.js`, and the Tools questions in `tests.js`). Each question carries all three languages, so switching the site language mid-test translates it in place. Industry terms (BOL, TONU, Layover…) stay in English.

Every answer gets instant feedback with an explanation. The results screen shows the score, a pass/fail result (pass mark 70%) and a review of the mistakes. Best scores show on the test cards and on the Profile page.

## Accounts and profile (`#/signin`, `#/signup`, `#/profile`)

Visitors can sign up, sign in and keep a profile: name, username, role, city and country, a bio, a learning goal and an avatar colour. They can edit it, change their password and sign out (with an in-page confirmation). The Profile page also shows their stats, saved to the account:
- **Typing Test:** best and average speed, tests taken.
- **State Match:** rounds played, best score, perfect rounds.
- **Long Haul:** driver level, deliveries, bank balance.

The games record results with `src/lib/stats.js`.

`src/lib/auth.js` uses Supabase Auth when `.env` is set (the same project as the news), with profiles in the `profiles` table. Until then, a demo mode keeps accounts in the visitor's browser (passwords SHA-256 hashed). **Setup: `docs/ACCOUNTS.md`.**

## News (`#/news`, `#/news/<id>`)

New posts in your own Telegram channel appear here automatically. A bot added to the channel sends each
post to a Supabase Edge Function (`supabase/functions/telegram-webhook`). The function saves the text
(with its formatting), photos (albums merged into one post), videos up to 20 MB and the Telegram link in the
`news_posts` table (`supabase/migrations/`). Edits update the post in place.

`src/components/News.jsx` reads that table with the anon key from `.env` (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`; see `.env.example`) and checks for new posts every 2 minutes while it is open.
**Setup steps: `docs/TELEGRAM_SETUP.md`.** `npm test` runs the webhook against simulated channel updates.

The page has cards with topic/date/sort filters and search. Each post opens as an article with its Telegram
formatting rendered (`src/lib/telegramMarkdown.js`, escaped and link-checked; bare links become clickable),
an album gallery and an "Open in Telegram" link.

Posts can also be added by hand in `src/data/localNews.js` (title, topic, date, text, and an image and/or video
in `public/media`). They are shown with the channel posts, still appear if Supabase is unreachable or not set
up yet, and are hidden automatically once the channel table has a post with the same title.

## Site assistant (chatbot)

The logo mark in the bottom-right corner opens a chat sidebar that answers questions about the site
in EN/RU/UZ. It works out of the box from the site's own content; optional AI answers through a
Supabase function. See `docs/ASSISTANT.md`.

## Standalone files

`npm run build:typing` builds the Typing Test as one self-contained HTML file (`dist/typing-test.html`), with an EN/РУ/UZ switch. The entry is `src/standalone/typing.jsx`; add other entries there and build them with `scripts/build-standalone.mjs`.
`npm run build:mapping` and `npm run build:tests` build State Match and the Tests page the same way.
