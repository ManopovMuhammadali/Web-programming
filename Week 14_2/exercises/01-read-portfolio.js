"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");

async function main() {
  const file = path.join(__dirname, "../data/portfolio.json");
  const portfolio = JSON.parse(await fs.readFile(file, "utf8"));
  console.log(`${portfolio.student} — ${portfolio.course}`);
  for (const project of portfolio.projects) console.log(`• ${project.name} (${project.technology})`);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
