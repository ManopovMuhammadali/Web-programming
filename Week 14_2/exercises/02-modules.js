"use strict";
const { gradeFor } = require("../challenge/grades");
const samples = [96, 84, 73, 64, 42];
console.log("CommonJS module demo:", samples.map((score) => `${score} → ${gradeFor(score)}`).join(" | "));
