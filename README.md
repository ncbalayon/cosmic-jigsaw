# The Cosmic Jigsaw

An interactive 3D map of the conspiracy theories, myths and legends about the universe, built like a jigsaw puzzle to find how every piece connects. Created by Neil Christian P. Balayon using Claude Cowork.

**Live site:** https://ncbalayon.github.io/cosmic-jigsaw/

## What it is

A 3D target map of over 300 conspiracy theories, myths and legends about the universe, from flat Earth, Area 51 and the Anunnaki to ghosts, the multiverse, the dark forest theory and Bakunawa, the Filipino serpent that swallows the Moon. Each theory sits on one of four rings depending on how well the evidence supports it: open science (closest to the centre), untestable, misread science or debunked.

## How it works

The map is split into 10 coloured slices, one per theme:

| Theme | Examples |
|---|---|
| Shape of the world | Flat Earth, Hollow Earth, Geocentrism, lands beyond the Antarctic ice wall |
| Space travel hoaxes | Moon landing hoax, Space is fake |
| Hidden objects and doom | Nibiru, Planet Nine, Moon far-side bases, 2012 |
| Aliens and cover-ups | Roswell, Area 51, Grusch's claims, the 2026 UFO files |
| Nature of the cosmos | Simulation hypothesis, the multiverse, astrology, full moon madness |
| Alien beings | Anunnaki, Greys, Reptilians, Starseeds, the dark forest theory |
| Spirits and the unseen | Ghosts, demons, consciousness, remote viewing, Mothman |
| Secret projects and tech | HAARP, chemtrails, CERN portals, Project Blue Beam |
| Lost worlds | Atlantis, Agartha, Admiral Byrd's land beyond the pole, Nazca, Tartaria |
| Myths and legends | Bakunawa, Atlas, Yggdrasil, the Seven Sisters, Tunguska, the lost cosmonauts |

It works like an investigation board:

- **Strings** connect theories that are built on each other, share the same lore, get confused with each other, have the same explanation, or have a real-science counterpart.
- **People** who proposed or spread each idea float above the map as gold diamonds. The **sources that checked them** sit below as blue boxes.
- **Faith traditions** ring the outer edge as cream circles. They are deliberately not rated: each shows how that faith pictures the universe and which theories, myths and legends borrow from it.
- **Investigation trails** walk you through a chain step by step, such as how one 1976 book fed the Anunnaki, Reptilian and Nibiru theories, or how one physicist links psychic spying to the 2026 UFO claims.
- **The connection finder** links any two pieces with the shortest chain of strings, explaining each step. Try "Surprise me" for a random pair.
- **Share links**: every case, person, trail and connection has its own address, such as `#bakunawa-and-the-seven-moons` or `#connect/flat-earth/the-dark-forest-theory`, and each case file has a Copy link button.
- **Case files** show the claim, what the evidence shows, a way to check it yourself, real NASA images or an original illustration, and source links.

### Controls

- Drag to orbit, scroll to zoom, and hover a pin to light up its connections.
- Press `/` to search for any theory, person or checker.
- Filter by theme or ring, and adjust graph settings in the sidebar.
- Press **H** to hide every panel and see the full 3D map.
- On phones, the sidebar becomes a slide-in drawer.

## Project files

```
index.html                  The Cosmic Jigsaw (markup)
conspiracies.html           Redirect from the old address to the home page
book.html                   The book view (PDF)
embed.html                  Embeddable version of the map
privacy.html                Privacy page
admin.html                  Suggestions inbox (sign-in only)
sw.js                       Offline support and cache
manifest.webmanifest        Web app manifest
sitemap.xml                 Sitemap for search engines
icon.svg                    Browser tab icon
og.png                      Preview image shown when the link is shared
ACCOUNTS-SETUP.md           How to turn on sign-in and accounts
EMAIL-ALERTS-SETUP.md       How to turn on email alerts
LICENSE                     MIT license
c/                          One share page per case
book/images/                Images used by the book
css/
  admin.css                 Styles for the suggestions inbox
  board/base.css            Colours, type, nav, list and footer
  board/layout.css          Full-screen 3D layout, HUD, sidebar, case file
  board/casepage.css        Styles for full-screen case pages
js/
  admin.js                  Suggestions inbox logic
  board/config.js           Public site settings (sign-in and accounts)
  board/data/rings-and-themes.js     Themes and verdict rings
  board/data/theories/*.js           The cases, one file per theme
  board/data/connections.js          Strings between theories
  board/data/people-and-checkers.js  Who spread and who checked each idea
  board/data/trails.js               Guided investigation trails
  board/data/whats-new.js            "What's new" entries
  board/data/places.js               Places for the world map
  board/data/world.js                World map outline
  board/art.js              Original SVG illustrations
  board/ui.js               Panels, case file, search, filters, list view
  board/scene3d.js          The 3D target map, labels and camera
  board/links.js            Share links for cases, trails and connections
  board/casepage.js         Full-screen case and node pages
  board/explore.js          Offline support and extra controls
  board/extras.js           Extra panels and views
  board/quiz.js             The quiz
  board/helper.js           "Ask the Jigsaw" built-in helper
  board/pages.js            Map, About and All cases page switching
  board/accounts.js         Sign-in and accounts
  board/more.js             More panels and views
  board/more2.js            More panels and views
  board/more3.js            More panels and views
  board/more4.js            More panels and views
  board/more5.js            More panels and views
  board/iris.js             Animated iridescent background below the map
tools/make-share-pages.py   Generates the share pages in c/
tools/check-data.js         Checks the data for broken links, duplicates and bad citations
tools/share-images/         Draws the share preview images and rebuilds the share pages
docs/AI-HANDOFF.md          Project guide for any AI assistant
supabase/                   Database setup and rules for accounts
```

### Adding a piece to the jigsaw

1. Add an entry to the matching theme file in `js/board/data/theories/`.
2. Connect it to other theories in `connections.js`.
3. Add the people who spread it and the sources that checked it in `people-and-checkers.js`.
4. Optionally, add it to a trail in `trails.js`.

The counts on the page update automatically. For the full checklist (art, share pages, data check, cache version), see [docs/AI-HANDOFF.md](docs/AI-HANDOFF.md), which also explains the whole project to any AI assistant you use. To add a new theme, add it to `rings-and-themes.js`, create its file in `theories/`, and add a `<script>` line for it in `index.html`.

## Run it locally

No build step. Open `index.html` in a browser, keeping the `css` and `js` folders next to it, or serve the folder with any static server:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Publish with GitHub Pages

1. Push this folder to the `cosmic-jigsaw` repository on GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. The site goes live at https://ncbalayon.github.io/cosmic-jigsaw/.

## Built with

- [three.js](https://threejs.org/) r128, loaded from cdnjs
- Google Fonts: Inter, Inter Tight and JetBrains Mono
- Plain HTML, CSS and JavaScript, with no build tools
- Images and video from the [NASA Image and Video Library](https://images.nasa.gov/), linked directly from NASA's servers. NASA media is generally not copyrighted; co-credits to ESA, CSA and STScI are shown in each caption.
- Created with Claude Cowork by Anthropic

## Notes

The map is a schematic, not to scale. Where each theory sits on the rings is an editorial judgement based on the published evidence summarised in its case file, and every case file lists its sources so you can check them yourself. Some cases involve real people and recent events; they are described as reported by news outlets and fact-checkers.

## Author

Neil Christian P. Balayon, MSc

## License

[MIT](LICENSE)
