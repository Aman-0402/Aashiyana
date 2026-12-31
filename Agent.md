# Aashiyana: agent rules, map and progress

Read this first, then open only the files your task touches.

## Rules

1. **Commit and push to `origin/main` after every change**, without waiting to be asked.
2. **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
3. Add an entry to "Progress" below with every change, and keep "Still to do" current.
4. Keep `noindex` (the owner removed the on-page "Sample website" banner). No real business's name, prices or photos, no invented
   reviews or ratings. No online payment.
5. This repository is public: no lead data, no secrets.
6. Respect `prefers-reduced-motion`. Keep the page free of sideways scroll from 320px to 2560px.
7. Content width is at most 1550px (`wrap` in `src/index.css`).
- The footer ends with the domain line: "On a real site you buy your own domain, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours." (same meaning as `DOMAIN_NOTE` in the freelancer repo's `src/content/packages.ts`; owner's words, 2026-12-31). Keep it in the footer of every page and in any new demo built from this one.

## Goal

A frontend-only sample website for property dealers, shown to owners in Bokaro Steel City to sell them a website.
English. No backend.

- Live: https://aman-0402.github.io/Aashiyana/
- Code: https://github.com/Aman-0402/Aashiyana
- Stack: React 19, TypeScript, Vite 8, Tailwind CSS 4, lucide-react, Lenis (smooth scroll), three.js (3D views, loaded on demand).

## Pages

Separate HTML files, built by Vite (`build.rollupOptions.input` in `vite.config.ts`). Links between pages are normal links.

| URL | Page | Holds |
|---|---|---|
| `/` | Home | 3D town of all listings with search, photo strip, choices, numbers, loan calculator, steps |
| `/properties/` | Main | Filters, listings and the site visit dialog |
| `/about/` | About | Story, numbers, walk-through note, FAQ |
| `/gallery/` | Gallery | Drawings of the homes and stock photos |
| `/contact/` | Contact | Hours, address, map link, WhatsApp |

To add a page: copy a `<slug>/index.html`, set `data-page`, add it to `input` in `vite.config.ts`, add it to `NAV` and `App`.

## What the site has

- 3D town on wide screens: each listing is a building, filters fade the rest, day and evening light, price tags
- 3D walk-through of every home on any screen (rooms drawn from bedrooms and size) and a view of the plot
- 4.6 second opening once per visit, a street of homes that draws itself and lights up (`?intro` replays, none with reduced motion)
- Buy, rent or both, bedroom and budget filters, loan estimate on sale listings
- Listing cards
- Site visit dialog
- Phone action bar

## File map

| File | What it holds |
|---|---|
| `src/site.ts` | Name, phone, address, hours, prices, "Website by" line. Start here to adapt it for a client. |
| `src/App.tsx` | All four pages (home, properties, about, contact) plus the shared header, footer and phone bar. `page` decides which one renders. |
| `src/nav.ts` | `page` (read from `data-page` on the html element) and `href()` for links that work under the base path |
| `index.html`, `properties/index.html`, `about/index.html`, `contact/index.html` | One real HTML file per page, each with its own title and `data-page`. All load the same script. |
| `src/logic.js` | listing search, lakh and crore format, loan payment, floor plan, visit message. Tested in `test/`. |
| `src/fx.tsx` | Scroll reveal, card tilt, smooth scroll, headline words, photo strip, photo placeholder |
| `src/fx.css` | Shared animations and reduced-motion switch-off |
| `src/sections.tsx` | How-it-works steps, questions and closing band |
| `src/Town.tsx`, `src/town3d.ts` | The first screen: the town and the card under it |
| `src/buildings.ts` | One building per listing (colour by `id`, shape by bedrooms and title) |
| `src/Tour.tsx`, `src/home3d.ts` | The walk-through dialog: rooms, furniture, camera stops |
| `src/kit.ts`, `src/studio.ts`, `src/wants3d.ts` | 3D helpers, lights and clean-up, and who gets 3D |
| `src/Loader.tsx`, `src/open.css` | The 4.6 s opening, drawn SVG and CSS (no WebGL, shows at once): a flat block, a house and a plot are drawn, painted, their windows light one by one, then the name. Once per visit; `?intro` replays it; skipped for reduced motion |
| `src/real.tsx`, `src/real.css` | `Facts` strip under the photo strip and `Kinds`, a photo bento (apartments, houses, plots, older homes) on Home |
| `src/stills.ts` | Dev only: renders `look-<id>` and `plan-<id>` pictures from the models |
| `src/index.css` | Theme colours, fonts, buttons |
| `public/photos/` | a1, a2, a3, a4, a6, a7, hero, s1 to s6 (stock photos of homes and plots in India), look-<id> and plan-<id> (rendered) |
| `PHOTOS.md` | Source and licence of every photo |
| `vite.config.ts` | Base path `/Aashiyana/` and the Content Security Policy added at build |
| `.github/workflows/pages.yml` | Test, type check, build and deploy on every push |

## Commands

`npm run dev` (port 5187), `npm test`, `npm run check`, `npm run build`.

If a deploy fails with "Fetching artifact metadata failed", re-run it: `gh run rerun <run id>`.

## Progress

- 2026-12-22: redesign and new opening. The 3D house intro (`loader3d.ts`) is replaced by an instant drawn opening (`Loader.tsx`, `open.css`). The photos were of European and American buildings; they are now public-domain photos of apartments, houses and plots in India, two of them of open land in Bokaro Steel City (`PHOTOS.md`). Home has a facts strip and a "Homes you can choose from" photo bento (`real.tsx`); the Gallery lists two more photos. Base font size is 106.25%. Checked: tsc, 5 tests, build, axe 0 on all 5 pages at 1280 and 390, no sideways scroll 320 to 2560. Not tested: real iPhone, Mac or Android devices.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- 2026-12-22: Retina and other high-density screens: the 3D canvases were drawn too big (zoomed and pushed to the bottom right, loading screen included). They now fit their boxes.
- 2026-12-21: Phone header. The row of page links that slid off the screen is gone. Below 768px one menu button opens a panel with every page, the opening hours, Call and WhatsApp (`src/PhoneMenu.tsx`, `src/menu.css`; page names, icons and hints are listed in `PhoneMenu.tsx`). Page headings have a stronger shade behind them on phones, and touch screens no longer read "Hover a picture".
- 2026-12-18: added README.md (what the site is, live link, pages).
- First version of the real estate demo: features above, tests, GitHub Pages deploy.
- Added a Content Security Policy to the built page.
- Redesign: width up to 1550px, photo hero, CC0 stock photos, animated placeholders, scroll reveal,
  parallax-style motion, card tilt, photo strip, progress line, smooth scrolling.

- Section polish: sticky header, how-it-works steps, questions, closing photo band.

- Fixed sideways scrolling on phones before reveal animations ran (`overflow-x: clip` on html and body).

- Three.js hero (`src/Hero3D.tsx`): a small house on a lawn that turns slowly. Only for screens 760px and wider with WebGL and no reduced-motion setting; separate ~134 KB (gzip) file so phones never download it. `src/wants3d.ts` holds the check and must not import Three.js.
- Removed the scroll progress line at the top of the page.

- Split into four real pages (Home, properties, About, Contact) with a shared header, footer and phone bar.

- Added eye-catching extras on Home (`src/flair.tsx`, `src/extras.tsx`, styles at the end of `src/fx.css`): cursor glow, magnetic buttons, click burst and card spotlight (mouse devices only, off with reduced motion), shine on buttons, a word marquee, count-up numbers worked out from the site's own data (no invented claims), and a home loan EMI calculator with an animated ring.

- Design polish from the design-taste checklist: balanced headings, no scale-from-zero animations, no repeating stripe gradients, a quicker ease-out on scroll reveals, pressed and invalid-field states, and the counted numbers redone as a left-aligned strip in the text colour (they were accent-coloured and unreadable on pale pages for the yellow and lime themes). Swapped the heading font from Fraunces to Plus Jakarta Sans and the page tint from cream to a faint green.

- 2026-12-20: 3D town hero, 3D walk-through for every listing, house-building intro, rendered listing pictures, loan estimate
  on cards, "buy or rent" shows all homes, new About and Contact sections. Cursor glow removed; hidden second word band and
  cut-off headings fixed. axe: no violations; no sideways scroll from 320px to 2560px.

After adding or changing a listing: run `npm run dev`, call `(await import("/src/stills.ts")).shoot()` in the browser
console and save the pictures to `public/photos/`.
- 2026-12-20: Polish: outline words in the moving band are clean now (no stray lines inside letters).
- 2026-12-20: `PLACE.phone` in `src/site.ts` is now the owner's own number (their decision), so WhatsApp messages
  and the Call buttons reach them while this is a demo. Put the client's number there for a real business.

## Still to do

- Real business name, phone number, address and prices from the client (`src/site.ts`).
- The owner's own photos in place of the stock ones. Real floor plans, if the client has them, in place of the drawn ones.
- Speed budget and uptime monitoring are not set up; not yet tried with a screen reader.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
