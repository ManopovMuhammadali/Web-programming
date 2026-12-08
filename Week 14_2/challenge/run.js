"use strict";

const fs = require("node:fs");
const path = require("node:path");
// The page-13 CommonJS practice is to import only the export this script needs.
const { listProjectTitles } = require("./project-tools");

const portfolioFile = path.join(__dirname, "../data/portfolio.json");
const portfolio = JSON.parse(fs.readFileSync(portfolioFile, "utf8"));
console.log("Projects in my portfolio:");
for (const title of listProjectTitles(portfolio.projects)) console.log(`- ${title}`);
