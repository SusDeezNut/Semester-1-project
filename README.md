# Pokémon Cards — HD7

Small static site showing Pokémon cards. I added bug-type placeholder pages and a small JS enhancement to match the project rubric.

## What I added
- `main.js` — lightweight JavaScript that:
  - Opens a modal when a `View Details` link is clicked and loads the linked HTML into the modal via `fetch()` (no page navigation required).
  - Adds a simple mobile menu toggle to the header.
  - Provides a tiny image carousel if a detail page contains multiple images.
- `bug.html`, `caterpie.html`, `metapod.html`, `butterfree.html`, `weedle.html`, `kakuna.html`, `beedrill.html`, `paras.html`, `venonat.html`, `scyther.html`, `pinsir.html` — detail pages for bugs (some were added earlier).
- Updated `index.html` and `indext.html` to include modal markup and to use the new JS.
- `pokemon.css` updated with modal CSS and emoji sizing.

## How to run locally
1. Open `index.html` (or `indext.html`) in a browser (double-click or `open index.html`).
2. Click any `View Details` button — the details page will load into a modal.

Notes:
- JavaScript uses `fetch()` to load detail pages; on some browsers, loading `index.html` via the `file://` protocol may block `fetch()` due to CORS/strict file security. If `View Details` does not open, run a simple local server from the project root:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/index.html
```

## Rubric mapping (quick)
- Technical & CSS: custom responsive CSS in `pokemon.css` (media queries present).
- UI/UX: consistent card layout; placeholder emoji used for bug images (accessible `aria-label`).
- Deployment / repo: add a `README.md` and push to GitHub; enable GitHub Pages to show the site.
- Report / process: no PDF report found in the repo — add `report/project_report.pdf` if required.
- Bonus JS: `main.js` implements modal and mobile menu for the bonus.

If you want, I can also:
- Add a `report.pdf` skeleton (Markdown -> PDF).
- Commit changes and create a sample `.github/workflows` GitHub Pages action.

---
Made edits locally in this workspace. Tell me which follow-up you want next.
# Semester-1-project
# Semester-1-project
