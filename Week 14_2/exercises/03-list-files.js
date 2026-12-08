"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
async function list(directory = path.join(__dirname, "../data")) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const info = entry.isFile() ? await fs.stat(fullPath) : null;
    console.log(`${entry.isDirectory() ? "DIR " : "FILE"} ${entry.name}${info ? ` (${info.size} bytes)` : ""}`);
  }
}
list(process.argv[2]).catch((error) => { console.error(error.message); process.exitCode = 1; });
