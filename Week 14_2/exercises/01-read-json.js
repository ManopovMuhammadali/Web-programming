"use strict";
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const file = path.join(__dirname, "../data/students.json");
console.log("Sync read:", JSON.parse(fs.readFileSync(file, "utf8")).length, "sample records");
fsp.readFile(file, "utf8").then((text) => console.log("Async read:", JSON.parse(text).map((student) => student.name).join(", "))).catch((error) => { console.error(error.message); process.exitCode = 1; });
