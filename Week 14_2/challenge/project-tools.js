"use strict";

function countProjects(projects) {
  if (!Array.isArray(projects)) throw new TypeError("projects must be an array");
  return projects.length;
}

function listProjectTitles(projects) {
  if (!Array.isArray(projects)) throw new TypeError("projects must be an array");
  return projects.map((project) => project.name);
}

module.exports = { countProjects, listProjectTitles };
