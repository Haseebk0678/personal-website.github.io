# Haseeb Khan’s portfolio

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and visit http://127.0.0.1:8000. The site needs no build step.

## Pre-PR checks

With Node 22 and Python 3 installed, run these commands from the repository root.

```sh
cd checks
npm ci
npx playwright install chromium
npm run check
```

To use an installed Chrome browser instead, skip the Chromium install and run `CHROME_CHANNEL=chrome npm run check`. The suite checks HTML, CSS, JavaScript, accessibility, links to local sections, assets, book dialogs, puzzle controls and the persistent reward. It also audits the test dependencies.

## Docker

From the root, run `docker build -t portfolio .` and then `docker run --rm -p 127.0.0.1:8080:80 portfolio`. In another terminal, run `cd checks && BASE_URL=http://127.0.0.1:8080 npm test`. GitHub Actions tests this container on pushes and pull requests.

## Books

Edit the book entries in index.html. Each dialog has a “To be added” placeholder for personal notes. Checkmate reveals an egg. Cracking it with three hits unlocks the third book until reset or reload.
