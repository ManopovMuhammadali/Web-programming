"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");

function gradeFor(average) {
  if (average >= 90) return "A";
  if (average >= 80) return "B";
  if (average >= 70) return "C";
  if (average >= 60) return "D";
  return "F";
}

function buildReport(students) {
  if (!Array.isArray(students) || students.length === 0) throw new Error("Input must contain at least one student.");
  const rows = students.map((student, index) => {
    if (!student || typeof student.name !== "string" || !student.name.trim()) throw new Error(`Student ${index + 1} needs a name.`);
    if (!Array.isArray(student.scores) || student.scores.length !== 3 || student.scores.some((score) => !Number.isFinite(score) || score < 0 || score > 100)) throw new Error(`${student.name} needs exactly three scores from 0 to 100.`);
    const average = Number((student.scores.reduce((sum, score) => sum + score, 0) / 3).toFixed(2));
    return { name: student.name.trim(), scores: student.scores, average, grade: gradeFor(average) };
  });
  const classAverage = Number((rows.reduce((sum, row) => sum + row.average, 0) / rows.length).toFixed(2));
  return { generatedAt: new Date().toISOString(), studentCount: rows.length, classAverage, gradeCounts: Object.fromEntries(["A","B","C","D","F"].map((grade) => [grade, rows.filter((row) => row.grade === grade).length])), students: rows };
}

async function main(inputPath, outputPath) {
  const source = JSON.parse(await fs.readFile(inputPath, "utf8"));
  const report = buildReport(source);
  await fs.writeFile(outputPath, JSON.stringify(report, null, 2) + "\n");
  console.log(`Wrote ${report.studentCount} grades to ${outputPath} (class average ${report.classAverage}).`);
}

if (require.main === module) main(process.argv[2] || path.join(__dirname, "../data/students.json"), process.argv[3] || path.join(__dirname, "grades.json")).catch((error) => { console.error(error.message); process.exitCode = 1; });
module.exports = { buildReport, gradeFor };
