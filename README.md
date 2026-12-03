# Jeel Solanki · Portfolio (homepage)

A warm, sunflower-and-amber bento homepage. Vanilla HTML, CSS and ES modules.
No framework, no build step, no runtime dependencies except Google Fonts
(Prata for titles, Manrope for body).

## Run locally

Any static server works. With Python:

```
cd site
python3 -m http.server 8000
```

Then open http://localhost:8000/. Opening `index.html` straight from disk will not work, because ES modules need http.

## Deploy to GitHub Pages

1. Push the contents of `site/` to the root of a repo on `main`
   (or keep it in `/docs` and pick that folder in step 2).
2. In the repo, open **Settings → Pages → Build and deployment**, pick **Deploy from a branch**, then `main` / `/ (root)`.
3. Open `https://<user>.github.io/<repo>/`.

All paths are relative, so the same files work at `<user>.github.io/` and `<user>.github.io/<repo>/`.
`.nojekyll` is included, and `404.html` is a byte-for-byte copy of `index.html`.
**If you edit `index.html`, copy it over `404.html` again.**

## What's built

Colours, the sunflower and its animation, component styling and all copy and photos come from the previous build (`D:\PDL\folio\jeel-solanki-homepage.html`). The layout is the bento wireframe.

| Section | Notes |
| --- | --- |
| Top bar | Sticky at 768px and up. Sunflower mark, Work / About / Experience / Skills / Contact with scrollspy, theme switch |
| Bottom tab bar | Below 768px only. Home, Work, About, Career, Skills, from the same nav data |
| Hero | "Hello there, sunshine!", "I'm Jeel Solanki." with the painted sunflower (slow 48s turn, 6s on hover). Intro with its highlights, Connect, "Reach out" LinkedIn and Email. Video cell plays `assets/intro.mp4` |
| Marquee | Product Design, UX Research, Figma, AI Prototyping with amber dots. Pause button, still under reduced motion |
| Case studies | ITR, Groww, INAARA (tall) with real thumbnails, name, headline and tags. Other case studies: Apollo 24\|7, Nutra Dynamics, Public Hubs. Built with AI (in progress) |
| Recommendations | Five cards in a side-scrolling row. Prata quote with an amber opening mark |
| About me | Sunset reading photo as the portrait, about copy with highlights, then 8 sketches and reading photos |
| Experience | Timeline accordion with the previous build's bullets and highlights |
| Education | PDL, B.Arch, HSC |
| Skills and tools | Label and value rows with hairlines |
| Contact | "Got a problem worth solving? Let's connect." with Email and LinkedIn cards over the sunflower field video |

Paper grain and a soft sunlight glow sit behind the whole page. Dark mode uses the same palette at dusk (the previous build was light only, so dark is derived from it). The site follows the OS theme until you flip the switch.

## Content to fill in (all in `js/data.js`)

| Slot | Where | Current state |
| --- | --- | --- |
| Email, LinkedIn | `contact` | Filled in |
| Resume | `contact` | Empty. Shows "Coming soon" and a toast instead of a dead link |
| 5 recommendations | `recommendations` | "Recommendation quote goes here." / Name / Position, Company |
| B.Arch and HSC institute and year | `education` | Empty fields stay hidden |
| Case study pages | `#/work/<id>` | Not built yet. Clicking a card shows "case study coming soon" |
| Intro video | `intro.video` | Clicking play shows "coming soon" until `assets/intro.mp4` exists |

Use `**double asterisks**` in `data.js` to highlight a phrase in bold.

## Assets

Included: `assets/sunflower.png`, `assets/work/*.jpg` (6 thumbnails, 960 × 720) and `assets/about/*.jpg` (9 photos).

| Still to add | Suggested path | Format | Target size |
| --- | --- | --- | --- |
| Intro video | `assets/intro.mp4` | MP4 (H.264) | 1080 × 1350 (4:5), 45 to 60 s |
| Intro poster | `assets/intro-poster.jpg` | JPG / WebP | 1080 × 1350 |
| Recommender photos | `assets/people/<name>.jpg` | JPG | 160 × 160 |
| Resume | `assets/jeel-solanki-resume.pdf` | PDF | |
| iOS touch icon | `apple-touch-icon.png` | PNG | 180 × 180 (add a `<link>` when ready) |
| Social preview | `assets/og.png` | PNG / JPG | 1200 × 630 |
## Responsive QA

Checked in Chromium (Claude desktop browser pane) with viewport emulation.

| Width | Layout | H-scroll | Result |
| --- | --- | --- | --- |
| 320 | Single column, bottom tab bar, "Let's talk" moves to hero | None | Pass |
| 375 | Single column, bottom sheet dialog | None | Pass |
| 768 | 12-col bento, sticky top bar, centred modal | None | Pass |
| 1024 | Two-up work grid, skills side by side | None | Pass |
| 1440 | Full bento, 8-photo gallery row, content capped at 1440px | None | Pass |

Not yet verified: 480, 1280 and 1920 by eye, WebKit and Firefox, Lighthouse scores, and a real GitHub Pages deploy.

## Deviations from the master prompt

- **Sidebar.** The prompt asks for a left sidebar at 768px and up. The wireframe shows a top bar, so the wireframe won: a sticky top bar at 768px and up, with a bottom tab bar below that.
- **`--content-max`** is 1440px instead of 1200px, so the bento frame stays tight like the sketch. Text inside cells is capped at about 64 characters per line.
- **"No padding on boxes"** is read as: cells sit flush in the frame with one small, even gap, and images bleed to the cell edges. Text cells keep inner padding so the copy stays readable.
