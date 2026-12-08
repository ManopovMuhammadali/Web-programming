"use strict";

const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createServer } = require("../server");
const { buildReport, gradeFor } = require("../challenge/grades");

let server;
let baseUrl;

before(async function startTestServer() {
  server = createServer();
  await new Promise(function waitUntilListening(resolve, reject) {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  baseUrl = "http://127.0.0.1:" + address.port;
});

after(async function stopTestServer() {
  if (!server) return;
  await new Promise(function closeTestServer(resolve, reject) {
    server.close(function onClose(error) {
      if (error) reject(error);
      else resolve();
    });
  });
});

test("GET / returns the personal welcome message", async function () {
  const response = await fetch(baseUrl + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/plain/);
  assert.equal(await response.text(), "Welcome to Muhammadali's Node.js server.\n");
});

test("GET /time returns a valid ISO timestamp", async function () {
  const response = await fetch(baseUrl + "/time");
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(typeof payload.time, "string");
  assert.ok(Number.isFinite(Date.parse(payload.time)));
});

test("GET /data reads the portfolio JSON file", async function () {
  const response = await fetch(baseUrl + "/data");
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.student, "Muhammadali Manopov");
  assert.equal(payload.week, "14_2");
  assert.ok(Array.isArray(payload.projects));
});

test("GET /demo serves the integrated portfolio project page", async function () {
  const response = await fetch(baseUrl + "/demo");
  const page = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(page, /Node\.js Server Lab/);
});

test("GET /styles.css serves the portfolio-matched project styles", async function () {
  const response = await fetch(baseUrl + "/styles.css");
  const styles = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/css/);
  assert.match(styles, /node-hero/);
});

test("unknown routes return 404", async function () {
  const response = await fetch(baseUrl + "/not-a-route");
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "Not Found\n");
});

test("unsupported methods return 405 and advertise GET", async function () {
  const response = await fetch(baseUrl + "/time", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET");
  assert.equal(await response.text(), "Method Not Allowed\n");
});

test("grade challenge calculates boundaries and validates scores", function () {
  assert.equal(gradeFor(90), "A");
  assert.equal(gradeFor(89.99), "B");
  const report = buildReport([{ name: "Sample", scores: [90, 80, 70] }]);
  assert.equal(report.students[0].average, 80);
  assert.equal(report.students[0].grade, "B");
  assert.throws(() => buildReport([{ name: "Sample", scores: [101, 80, 70] }]), /three scores from 0 to 100/);
});
