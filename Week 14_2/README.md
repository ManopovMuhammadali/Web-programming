# Week 14_2 — Node.js Server Lab

This project extends my Web Programming portfolio with a small Node.js HTTP server. It uses Node's built-in HTTP, filesystem and path modules, loads local settings with dotenv, and returns clear status codes for each route.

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

Run npm test to check the welcome route, time response, portfolio JSON, project page, 404 response and method handling.

## Files

- server.js — routes, HTTP responses and server startup.
- data/portfolio.json — the data returned by /data.
- index.html, styles.css and app.js — the portfolio-matched project page.
- .env.example — safe local defaults. The real .env file is ignored by Git.
