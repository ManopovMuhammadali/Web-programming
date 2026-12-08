"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

try {
  require("dotenv").config();
} catch (error) {
  const dotenvIsNotInstalled =
    error &&
    error.code === "MODULE_NOT_FOUND" &&
    /dotenv/.test(error.message);

  if (!dotenvIsNotInstalled) {
    throw error;
  }
}

const DATA_FILE = path.join(__dirname, "data", "portfolio.json");
const DEMO_FILE = path.join(__dirname, "index.html");
const SITE_ROOT = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

function sendText(response, statusCode, message, extraHeaders) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    ...(extraHeaders || {})
  });
  response.end(message + "\n");
}

function sendJSON(response, statusCode, value) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value, null, 2) + "\n");
}

async function serveStaticFile(pathname, response) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return false;
  }

  const aliases = {
    "/styles.css": "Week 14_2/styles.css",
    "/app.js": "Week 14_2/app.js",
    "/README.md": "Week 14_2/README.md"
  };
  const relativePath = aliases[decodedPath] || decodedPath.replace(/^\/+/, "");
  const segments = relativePath.split(/[\\/]/);

  if (
    !relativePath ||
    segments.some((segment) => !segment || segment.startsWith(".")) ||
    segments.includes("node_modules")
  ) {
    return false;
  }

  const filePath = path.resolve(SITE_ROOT, relativePath);

  if (filePath !== SITE_ROOT && !filePath.startsWith(SITE_ROOT + path.sep)) {
    return false;
  }

  let file;

  try {
    file = await fs.readFile(filePath);
  } catch (error) {
    if (error && error.code === "ENOENT") return false;
    throw error;
  }

  const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-cache"
  });
  response.end(file);
  return true;
}

function createServer() {
  return http.createServer(async function handleRequest(request, response) {
    try {
      const pathname = new URL(request.url || "/", "http://localhost").pathname;

      if (request.method !== "GET") {
        sendText(response, 405, "Method Not Allowed", { Allow: "GET" });
        return;
      }

      if (pathname === "/") {
        sendText(response, 200, "Welcome to Muhammadali's Node.js server.");
        return;
      }

      if (pathname === "/time") {
        sendJSON(response, 200, { time: new Date().toISOString() });
        return;
      }

      if (pathname === "/data") {
        const portfolioText = await fs.readFile(DATA_FILE, "utf8");
        const portfolio = JSON.parse(portfolioText);
        sendJSON(response, 200, portfolio);
        return;
      }

      if (pathname === "/demo") {
        const page = await fs.readFile(DEMO_FILE, "utf8");
        response.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        });
        response.end(page);
        return;
      }

      if (await serveStaticFile(pathname, response)) return;

      sendText(response, 404, "Not Found");
    } catch (error) {
      console.error("Request failed:", error.message);

      if (response.headersSent) {
        response.destroy(error);
        return;
      }

      sendJSON(response, 500, {
        error: "The server could not complete this request."
      });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "127.0.0.1";

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("PORT must be an integer from 1 to 65535.");
    process.exitCode = 1;
  } else {
    const server = createServer();

    server.on("error", function onServerError(error) {
      console.error("Server could not start:", error.message);
      process.exitCode = 1;
    });

    server.listen(port, host, function onListening() {
      console.log("Week 14_2 server listening at http://" + host + ":" + port);
      console.log("Open the portfolio project page at http://" + host + ":" + port + "/demo");
    });
  }
}

module.exports = { createServer };
