# Haseeb Khan’s portfolio

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and visit http://127.0.0.1:8000. The committed bundle works directly on GitHub Pages. Run `npm ci` once and `npm run dev` for Vite with React Fast Refresh. Use `npm run build` to regenerate `assets/app.js` and `assets/app.css`. Commit both bundles with their source. The local preview includes a Roam link to the separate dashboard on port 8040. CI checks for drift.

## Layout

- `index.html` is the GitHub Pages entry point.
- `src/` holds the React components written in TypeScript and CSS.
- `assets/` holds the generated browser bundle, images and résumé.
- `tests/` contains Playwright specs for the site, bookshelf and chess puzzle, plus the coverage reporter. Use GIVEN / WHEN / THEN steps.
- `.github/workflows/` runs checks against the Docker image.

## Pull request previews

Successful checks report source-mapped React line coverage across the desktop and phone runs. On same-repository PRs the bot updates one comment with the result and a link to a 14-day preview artifact. Sign in to GitHub, download and extract the ZIP, then open `index.html` or inspect `desktop.png` and `phone.png`. Fork PRs can use the workflow summary and artifacts instead.

## Pre-PR checks

With Node 22 and Python 3 installed, run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm run check
```

To use an installed Chrome browser instead, skip the Chromium install and run `CHROME_CHANNEL=chrome npm run check`. The suite checks HTML, CSS, JavaScript, accessibility, links to local sections, assets, book dialogs, puzzle controls and the three-hit reward and reset. It also audits the test dependencies.

## Docker

From the root, run `docker build -t portfolio .` and then `docker run --rm -p 127.0.0.1:8080:80 portfolio`. In another terminal, run `BASE_URL=http://127.0.0.1:8080 npm test`. GitHub Actions tests this container on pushes and pull requests.

## Books

Edit the book entries shared by the portfolio and `books.html` in `src/Bookshelf.tsx`. Each dialog has a “To be added” placeholder for personal notes. Checkmate reveals an egg. Cracking it with three hits unlocks the third book in the same browser and origin. Resetting the puzzle keeps the reward. Clearing site data clears it.
