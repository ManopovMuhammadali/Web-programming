# Week 14_2 — Node.js Server Lab

This project completes the four Week 14_2 deliverables: a Node.js HTTP server, a grade report challenge, four practice exercises, and a connected update to my personal portfolio. It uses fictional sample data and original code.

## Run locally

1. Open a terminal in the Week 14_2 folder.
2. Copy the .env.example file to a private .env file.
3. Run npm install.
4. Run npm start.
5. Open http://127.0.0.1:3000/demo for the project page.

The project page is also published with GitHub Pages. GitHub Pages serves the HTML and source files; it does not run the Node.js server. Start the server locally before opening the endpoint links.

## Routes

| Method | Path | Result |
|---|---|---|
| GET | / | Personal welcome message |
| GET | /time | Current ISO timestamp as JSON |
| GET | /data | Portfolio details read from data/portfolio.json |
| GET | /demo | This project page |
| GET | Any unknown path | 404 Not Found |
| Other methods | Any path | 405 Method Not Allowed, with Allow: GET |

## Verify the server

Run `npm test` to check the welcome route, time response, portfolio JSON, project page, 404/405 handling, and grade boundaries. The server tests need local loopback access.

## Grade report challenge

Run `npm run grades` to read `data/students.json`, validate three scores per student, compute averages and letter grades, and write `challenge/grades.json`. Provide different paths with `node challenge/grades.js input.json output.json`. The browser table on the project page supports edits and downloads the same report shape.

## Practice exercises

- `npm run exercise:read-file` — synchronous and asynchronous JSON reads.
- `npm run exercise:modules` — import and reuse a CommonJS grade helper.
- `npm run exercise:list-files` — inspect a directory and file sizes.
- `npm run exercise:gitignore` — confirm `node_modules/` is ignored.

## Files

- server.js — routes, HTTP responses and server startup.
- data/portfolio.json — the data returned by /data.
- data/students.json and challenge/grades.js — sample input and grade calculator.
- exercises/ — four focused Node.js practice scripts.
- index.html, styles.css and app.js — the portfolio-matched project page.
- .env.example — safe local defaults. The real .env file is ignored by Git.
