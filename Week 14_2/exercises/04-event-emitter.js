"use strict";
const { EventEmitter } = require("node:events");
const { projects } = require("../data/portfolio.json");

const portfolioEvents = new EventEmitter();
portfolioEvents.on("project:selected", (project) => {
  console.log(`Selected ${project.name}: ${project.technology}`);
});
portfolioEvents.on("project:selected", (project) => {
  console.log(`Project route: ${project.path}`);
});

const selectedProject = projects.find((project) => project.name === process.argv[2]) || projects[0];
portfolioEvents.emit("project:selected", selectedProject);
