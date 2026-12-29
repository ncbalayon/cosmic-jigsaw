# The Cosmic Jigsaw: project handoff for any AI assistant

Paste this whole file into ChatGPT, Gemini, Claude or any other assistant (or attach it) before asking for help with the site. It explains what the project is, how it is built, the rules it follows and what is still open, so the assistant can carry on without the original chat.

Last updated: 29 December 2026.

---

## 1. Starter prompt (copy this first)

> You are helping me maintain **The Cosmic Jigsaw**, a static website (plain HTML, CSS and JavaScript, no build step) hosted on GitHub Pages. I'm attaching `docs/AI-HANDOFF.md` from the repo, which describes the project, its data format and its rules. Follow those rules exactly. When you change files, give me the complete changed file or a clear patch for each one. Don't commit, push or pull: I handle git myself with GitHub Desktop. Don't use em dashes in your replies or in site text.

---

## 2. What the project is

- **Name:** The Cosmic Jigsaw
- **What it does:** a 3D, investigation-board style map of conspiracy theories, myths and legends about the universe. Each "case" sits on one of four rings that show how well the evidence supports it, and strings connect related cases.
- **Owner and author:** Neil Christian P. Balayon, MSc (GitHub **@ncbalayon**, renamed from @neilbalayon in December 2026)
- **Live site:** https://ncbalayon.github.io/cosmic-jigsaw/
- **Repository:** https://github.com/ncbalayon/cosmic-jigsaw (branch `main`, GitHub Pages serves the repo root)
- **Local copy on the owner's PC:** `C:\cosmic-jigsaw` (the older folder `C:\universe-vs-conspiracies` is no longer used)
- **Credit line:** created by Neil Christian P. Balayon, MSc, using Claude Cowork; built with three.js
- **Scale (29 Dec 2026):** 379 cases, 892 links, 271 people and checkers, 88 trails, 10 themes

## 3. Owner's standing rules

1. **No em dashes** anywhere: not in replies, site text or case text.
2. **Don't commit, push or pull.** Prepare file changes only; the owner commits with GitHub Desktop.
3. **Worldwide scope.** New cases should cover the whole world. Don't focus on the Philippines (some Philippine cases already exist; that's fine).
4. **Don't update the Google Docs book** ("Cosmic Jigsaw Book") unless the owner asks for it. The site's own printable book (`book.html`) builds itself from the data, so it needs no manual edits.
5. **Every factual claim needs a source.** Wikipedia is the default source; better primary sources are welcome. Don't keep a claim the source doesn't support; trim it instead.
6. **Plain, friendly English** a teenager can follow. Neutral tone: explain, don't mock.
7. **Never put secrets in the site** (see section 9).
8. When the owner asks "anything you can add?" he expects a numbered list of concrete ideas (new cases and features). He usually answers "all".

## 4. Tech stack

- Plain HTML, CSS and JavaScript. No framework, no bundler, no build step.
- three.js r128 from cdnjs for the 3D map.
- Google Fonts: Inter, Inter Tight, JetBrains Mono.
- A service worker (`sw.js`) for offline use.
- Supabase (free plan) for optional sign-in, progress sync, suggestions, polls and the quiz leaderboard.
- Resend, called from a Supabase Edge Function, emails the owner when someone sends a suggestion.

Run locally: `python -m http.server 8000` in the repo folder, then open http://localhost:8000.

## 5. File map

```
index.html                 The site (the 3D map is the home page; About and All cases are in-page sections)
admin.html, js/admin.js    Suggestions inbox and poll results for the owner (admins only)
book.html                  Printable book of every case (builds itself from the data)
embed.html                 One case as an embeddable card: embed.html?c=<slug>
privacy.html               Privacy page (mentions sign-in, polls, leaderboard)
c/<slug>.html, c/img/      One share page plus a 1200x630 preview image per case (generated)
sitemap.xml                Generated together with the share pages
sw.js                      Service worker. Bump VERSION after every change (see section 7)
conspiracies.html          Old address, redirects home
css/board/*.css, css/admin.css
js/board/
  data/rings-and-themes.js     Rings (verdicts) and the 10 themes
  data/theories/*.js           The cases, one file per theme (see the table below)
  data/connections.js          LINKS: strings between cases
  data/people-and-checkers.js  NODES: people who spread an idea, and sources that checked it
  data/trails.js               TRAILS: guided step-by-step investigations
  data/whats-new.js            WHATS_NEW: groups of newly added cases, newest first
  data/places.js               PLACES: case name -> [lat, lon, place] for the world map
  data/world.js                World outline for the world map
  art.js                       ART: original SVG illustrations, keyed by name
  config.js                    Supabase URL and public (publishable) key
  scene3d.js                   The 3D map
  ui.js                        Panels, case file, search, filters, list view
  casepage.js                  Full-page case view (#view/<slug>)
  links.js                     Share links (#<slug>, #connect/a/b)
  pages.js, quiz.js, explore.js, extras.js, helper.js, iris.js
  more.js .. more5.js          Feature batches: badges, bookmarks, debate view, polls, light theme,
                               read aloud, calm motion, world map, leaderboard, myth or fact, embed,
                               classroom mode, book
  accounts.js                  Sign-in (Google, GitHub; Discord and Facebook can be switched on)
supabase/*.sql             Database setup scripts (setup, admin, read, beliefs, leaderboard, tighten)
supabase/functions/notify-suggestion/index.ts   Email alert function
.github/workflows/keep-database-awake.yml   Daily request so the free database is less likely to be paused
tools/check-data.js        Data checker (run before every publish)
tools/share-images/make.py Draws share images and rebuilds c/*.html and sitemap.xml
tools/make-share-pages.py  Builds c/*.html and sitemap.xml (called by make.py)
ACCOUNTS-SETUP.md, EMAIL-ALERTS-SETUP.md   Setup guides
```

### Themes (the `c` field) and their files

| c | Theme | File in `js/board/data/theories/` |
|---|---|---|
| 0 | Shape of the world | shape-of-the-world.js |
| 1 | Space travel hoaxes | space-travel-hoaxes.js |
| 2 | Hidden objects and doom | hidden-objects-and-doom.js |
| 3 | Aliens and cover-ups | aliens-and-cover-ups.js |
| 4 | Nature of the cosmos | nature-of-the-cosmos.js |
| 5 | Alien beings | alien-beings.js |
| 6 | Spirits and the unseen | spirits-and-the-unseen.js |
| 7 | Secret projects and tech | secret-projects-and-tech.js |
| 8 | Lost worlds | lost-worlds.js |
| 9 | Myths and legends | myths-and-legends.js |

### Rings (the `v` field)

| v | Ring | Meaning |
|---|---|---|
| 0 | Open science | Real open question (closest to the centre). Add `real:1` when the claim turned out true |
| 1 | Untestable | Can't be checked either way |
| 2 | Misread science | The facts are real but the claim stretches them |
| 3 | Debunked | Strong evidence against |

## 6. Data formats

### A case (inside `T.push(...)` in a theme file)

Each theme file ends with `);` and its header comment says "(N cases)". Add new cases at the end, before the closing `);`, and raise N.

```js
{n:"The Great Pyramid's latitude matches the speed of light",   // unique name, also makes the slug
 ci:[[1,2],[2],[4],[0,3],[0]],      // for each evidence line, which src entries support it (0-based)
 c:8, v:2,                          // theme and ring
 w:"Internet meme, from the 2010s", // who or when, shown under the title
 m:[{"t":"svg","k":"pyrlight","c":"Illustration of ... (alt text)"}],  // art key from art.js
 src:[{"t":"Wikipedia: Great Pyramid of Giza","u":"https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza"}, ...],
 claim:"What believers say, in one or two sentences.",
 ev:["Evidence line 1.","Evidence line 2.", ...],   // same length as ci
 test:"A way readers can check it themselves.",
 note:"Why it sits on this ring."}
```

Rules: `ev` and `ci` must have the same length; every number in `ci` must be a valid index into `src`; the name must be unique across all theme files.

### Other data

- **LINKS** (`connections.js`): `["Case A","Case B","type","Why they connect."]`. Types: `feeds` (one built on the other), `lore` (shared lore), `confused` (often mixed up), `same` (same explanation), `real` (real-science counterpart).
- **NODES** (`people-and-checkers.js`): `{k:'fig'|'chk', n:"Name", w:"Role and dates", d:"One line.", to:["Case", ...]}`. `fig` = someone who spread an idea; `chk` = a source that checked it.
- **TRAILS** (`trails.js`): `{"n":"Title","d":"One line","steps":["Case or node name", ...]}`
- **WHATS_NEW** (`whats-new.js`): `{d:"18 December 2026",n:["Case name", ...]}`, newest group first.
- **PLACES** (`places.js`): `"Case name":[lat, lon, "Place, Country"]`, only for cases tied to a real place.
- **ART** (`art.js`): entries look like `key:W('#bg',\`...svg...\`),` and go before the final `};})();`. `W()` wraps the SVG (400x225 viewBox); `T(x,y,text,anchor,colour,size)` draws a text label.

## 7. How to add a case (checklist)

1. Check the name isn't already used (search all files in `theories/`).
2. Add the case object to the right theme file and raise "(N cases)" in its header.
3. Add an illustration to `art.js` with a new, unused key, and use that key in the case's `m` field.
4. Add 2 to 5 LINKS to related cases.
5. Optionally add people or checkers (NODES), or a trail step.
6. Add the name to a `WHATS_NEW` group dated today (create the group at the top if needed).
7. If the case has a real location, add it to `PLACES`.
8. Run `node tools/check-data.js`. It must say "No problems found."
9. Run `python tools/share-images/make.py` to draw the new share image and rebuild `c/*.html` and `sitemap.xml` (needs `pip install playwright` and `playwright install chromium`).
10. In `sw.js`, change `const VERSION='cj-YYYY-MM-DDx'` to a new value so visitors get the update.
11. Open the site locally and check the new case page.

To add a new JS or CSS file, also add it to the `SHELL` list in `sw.js` and to `index.html`.

## 8. Backend (Supabase)

- **Project ref:** `ickiolnohyhcwrovjfzi` (URL and publishable key are in `js/board/config.js`; they are public by design)
- **Tables:** `progress`, `suggestions`, `admins`, `belief_votes`, `quiz_scores`
- **Functions:** `is_admin`, `belief_counts(p_case)`, `belief_ranking()` (security definer)
- **Row-level security** is defined in the `supabase/*.sql` files.
- **Auth URL configuration:** Site URL and redirect URL are `https://ncbalayon.github.io/cosmic-jigsaw/`. The old neilbalayon address is still in the redirect list and can be removed.
- **Sign-in providers:** Google and GitHub are on. The GitHub OAuth app's homepage is the new address; its callback is `https://ickiolnohyhcwrovjfzi.supabase.co/auth/v1/callback`.
- **Email alerts:** Edge Function `notify-suggestion` (JWT verification off; it checks an `x-hook-secret` header instead). A Database Webhook named `email_new_suggestion` calls it on every INSERT into `public.suggestions`. It sends from `onboarding@resend.dev` to ncbalayon@gmail.com, with subject labels New case idea, Mistake reported, Feature request and New suggestion.
- **Admin:** ncbalayon@gmail.com is the site admin (listed in `admins`) and reviews suggestions at `admin.html`.

## 9. Secrets (names only, never values)

These live only in Supabase (Edge Functions > Secrets) and must never be written into the repo, the site or a chat:

- `RESEND_API_KEY`: the Resend key. It was once pasted into a chat, so the owner should replace it in Resend and update the secret.
- `HOOK_SECRET`: shared secret between the webhook header and the function.
- The Supabase **service role / secret key**, and the Google and GitHub OAuth client secrets: these stay in Supabase only.

## 10. Open items (as of 29 December 2026)

1. Replace the Resend API key if that has not been done yet (see section 9).
2. Optional: run `supabase/tighten.sql` in the Supabase SQL editor (tidier, faster database rules). Its `rls_auto_enable` line was already applied on 29 December.
3. Delete the test suggestion ("Test: email alerts") from the inbox if it is still there.
4. Remove the old `https://neilbalayon.github.io/cosmic-jigsaw/` entry from Supabase's redirect URLs.
5. Sources: 118 cases cite only Wikipedia (15 of them debunked, mostly folklore with no better source found yet). Health cases are done except indigo children. 93 more cases got papers, NASA, NOAA, USGS or museum sources on 29 Dec 2026. Recheck the Havana syndrome case now and then: JAMA put its two main studies under an expression of concern in December 2026.
6. Speed: the page loads 37 scripts (about 440 KB compressed) up front. Art and extra features could load later.
7. Loose pieces: 20 cases have fewer than two connections and 42 are not in any trail.
8. World map pins overlap in dense areas such as Egypt.
9. There is no visitor counter. If one is added, choose a privacy-friendly one and update `privacy.html`.

The sign-in library is pinned to one version with an integrity hash in `js/board/accounts.js` and `admin.html`. To update it, change the version and the hash together in both files, or sign-in will stop loading.

GitHub turns off scheduled workflows in public repositories after 60 days without repository activity. If that happens, re-enable "Keep database awake" in the Actions tab.

## 11. History in brief

- Started as "Universe vs Conspiracies", renamed to The Cosmic Jigsaw; the separate science page was removed.
- Added accounts (Supabase), a suggestions inbox and admin page, email alerts, polls, a leaderboard, a world map, myth or fact, embed, classroom mode, a printable book, share pages, light theme, read aloud and calm motion.
- Grew in batches of about 20 worldwide cases (batches 3 to 5 in mid-December 2026), each with art, links, trails and what's-new entries.
- 16 Dec 2026: GitHub username changed to ncbalayon; every site address, the email link, Supabase auth URLs and the GitHub OAuth app were updated.
- 18 Dec 2026: added "The Great Pyramid's latitude matches the speed of light" (Lost worlds, ring 2).
- 21 Dec 2026: added "The dinosaur-killing asteroid was an alien spaceship" (Aliens and cover-ups, ring 3) and a close button on the welcome box.
- 29 Dec 2026: corrected the shocked quartz evidence in that case, fixed the welcome box on phones, pinned the sign-in library, closed an exposed database function, and added the daily database request, this guide and the data tools.
- 29 Dec 2026 (later): stronger sources for 108 cases, with several factual corrections; phone map labels stay on screen and off the buttons; zoom buttons sit in a row under the map on phones, and the map fits phones held sideways.
