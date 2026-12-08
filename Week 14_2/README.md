# Week 14_2 — Node.js Server Lab

This project documents the four Week 14_2 deliverables listed in the course lecture PDF. The code and examples are written for my own portfolio and use my project data.

## Assignment checklist

1. **Practice Challenge page-13 — 25%**: an original CommonJS module exports portfolio helpers; `challenge/run.js` imports only `listProjectTitles` and applies it to `data/portfolio.json`. The course PDF labels this challenge by slide but does not provide a separate prompt, so this demonstrates the CommonJS import/export idea on that slide.
2. **Practice Exercises 1~4 — 25%**: `exercises/01-read-portfolio.js` reads the portfolio JSON asynchronously; `02-path-basics.js` uses Node's `path` module; `03-event-loop.js` demonstrates synchronous, nextTick, Promise and setImmediate ordering; `04-event-emitter.js` handles an emitted portfolio project selection.
3. **Node.js Server — 25%**: `server.js` serves `/`, `/time`, `/data`, `/demo`, static files, 404 responses and 405 responses. It uses Node's built-in HTTP, filesystem and path modules.
4. **Update your personal page with Node.js elements — 25%**: `index.html` follows the portfolio's existing navigation and visual theme, and the main portfolio links to this project from its coursework section.

## Run locally

1. Open a terminal in the `Week 14_2` folder.
2. Copy `.env.example` to `.env`.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://127.0.0.1:3000/demo`.

GitHub Pages serves the static portfolio page but does not run this Node.js process. Start the server locally to test its HTTP routes.

## Routes

| Method | Path | Result |
|---|---|---|
| GET | `/` | Personal welcome message |
| GET | `/time` | Current ISO timestamp as JSON |
| GET | `/data` | Portfolio data read from `data/portfolio.json` |
| GET | `/demo` | Redirects to the Week 14_2 project page |
| GET | unknown path | 404 Not Found |
| Other methods | any path | 405 Method Not Allowed with `Allow: GET` |

## Commands

- `npm run challenge` — run the page-13 CommonJS portfolio challenge.
- `npm run exercise:read-file` — asynchronous JSON read.
- `npm run exercise:path` — path construction and file name inspection.
- `npm run exercise:event-loop` — observe async callback ordering.
- `npm run exercise:events` — emit and handle a portfolio event.
- `npm test` — run automated HTTP route checks.

The server defaults to port 3000 and reads `PORT` and `HOST` from the environment. `.env.example` shows safe local settings; `.env` is ignored by Git.
