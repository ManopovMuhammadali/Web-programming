"use strict";
const path = require("node:path");
const pagePath = path.join(__dirname, "../index.html");
const dataPath = path.join(__dirname, "../data/portfolio.json");
console.log("Page:", path.basename(pagePath), "| extension:", path.extname(pagePath));
console.log("Data:", path.basename(dataPath), "| extension:", path.extname(dataPath));
