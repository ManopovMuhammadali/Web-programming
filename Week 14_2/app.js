"use strict";

var copyButton = document.getElementById("copy-setup");
var copyStatus = document.getElementById("copy-status");
var commandBlock = document.getElementById("setup-commands");

if (copyButton && copyStatus && commandBlock) {
  copyButton.addEventListener("click", async function copySetupSteps() {
    var commands = commandBlock.innerText.trim();

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(commands);
      } else {
        var temporaryField = document.createElement("textarea");
        temporaryField.value = commands;
        temporaryField.setAttribute("readonly", "");
        temporaryField.style.position = "fixed";
        temporaryField.style.opacity = "0";
        document.body.appendChild(temporaryField);
        temporaryField.select();
        var copied = document.execCommand("copy");
        temporaryField.remove();

        if (!copied) throw new Error("Clipboard copy was unavailable.");
      }

      copyStatus.textContent = "Setup steps copied.";
      copyButton.setAttribute("aria-label", "Setup steps copied");
    } catch (error) {
      copyStatus.textContent = "Copy was unavailable. Select the commands above instead.";
    }
  });
}

var gradeRows = document.getElementById("grade-rows");
if (gradeRows) {
  var gradeStatus = document.getElementById("grade-status");
  var letterGrade = function (n) { return n >= 90 ? "A" : n >= 80 ? "B" : n >= 70 ? "C" : n >= 60 ? "D" : "F"; };
  var currentReport = null;
  function updateGrades() {
    var students = Array.from(gradeRows.querySelectorAll("tr")).map(function (row) {
      return { name: row.querySelector("input[name=name]").value.trim(), scores: Array.from(row.querySelectorAll("input[type=number]")).map(function (input) { return input.value === "" ? NaN : Number(input.value); }) };
    });
    var invalid = students.some(function (s) { return !s.name || s.scores.length !== 3 || s.scores.some(function (n) { return !Number.isFinite(n) || n < 0 || n > 100; }); });
    gradeRows.querySelectorAll("tr").forEach(function (row, index) {
      var s = students[index]; var valid = s.name && s.scores.length === 3 && s.scores.every(function (n) { return Number.isFinite(n) && n >= 0 && n <= 100; });
      var average = valid ? s.scores.reduce(function (a, b) { return a + b; }, 0) / 3 : NaN;
      row.querySelector(".grade-average").textContent = valid ? average.toFixed(2) : "—";
      row.querySelector(".grade-letter").textContent = valid ? letterGrade(average) : "—";
    });
    if (!invalid) {
      var graded = students.map(function (s) { var average = Number((s.scores.reduce(function (a, b) { return a + b; }, 0) / 3).toFixed(2)); return { name: s.name, scores: s.scores, average: average, grade: letterGrade(average) }; });
      currentReport = { generatedAt: new Date().toISOString(), studentCount: graded.length, classAverage: Number((graded.reduce(function (a, s) { return a + s.average; }, 0) / graded.length).toFixed(2)), gradeCounts: Object.fromEntries(["A", "B", "C", "D", "F"].map(function (g) { return [g, graded.filter(function (s) { return s.grade === g; }).length]; })), students: graded };
    } else currentReport = null;
    document.getElementById("grade-count").textContent = invalid ? "—" : String(currentReport.studentCount);
    document.getElementById("class-average").textContent = invalid ? "—" : currentReport.classAverage.toFixed(2);
    document.getElementById("passing-count").textContent = invalid ? "—" : String(currentReport.students.filter(function (s) { return s.average >= 60; }).length);
    gradeStatus.textContent = invalid ? "Enter a name and three scores from 0 to 100 for every student." : "All scores are valid. The report is up to date.";
  }
  fetch("./data/students.json?v=3fb3ae6").then(function (response) { if (!response.ok) throw new Error("Could not load sample roster."); return response.json(); }).then(function (students) {
    gradeRows.innerHTML = students.map(function (s, i) { return '<tr><th scope="row"><input name="name" aria-label="Student ' + (i + 1) + ' name" maxlength="50" value="' + s.name + '"></th>' + s.scores.map(function (score, j) { return '<td><input type="number" aria-label="Student ' + (i + 1) + ' score ' + (j + 1) + '" min="0" max="100" step="1" value="' + score + '"></td>'; }).join("") + '<td class="grade-average">—</td><td class="grade-letter">—</td></tr>'; }).join("");
    gradeRows.addEventListener("input", updateGrades); updateGrades();
  }).catch(function (error) { gradeStatus.textContent = error.message; });
  document.getElementById("download-grades").addEventListener("click", function () {
    if (!currentReport) { gradeStatus.textContent = "Fix invalid scores before downloading."; return; }
    var url = URL.createObjectURL(new Blob([JSON.stringify(currentReport, null, 2) + "\n"], { type: "application/json" }));
    var link = document.createElement("a"); link.href = url; link.download = "grades.json"; link.click(); URL.revokeObjectURL(url);
  });
}
