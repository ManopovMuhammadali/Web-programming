"use strict";
const fs = require("node:fs");
const path = require("node:path");
const ignoreFile = path.join(__dirname, "../.gitignore");
const rules = fs.readFileSync(ignoreFile, "utf8").split(/\r?\n/).map((line) => line.trim());
if (!rules.includes("node_modules/")) {
  console.error("node_modules/ is missing from .gitignore");
  process.exitCode = 1;
} else {
  console.log("Git hygiene check passed: node_modules/ is ignored.");
}
