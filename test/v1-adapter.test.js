"use strict";
// Seed stability: the README promises a seed regenerates the same family of
// variations. These tests pin the current v1 adapter (mutator.js) to the
// output of the tagged v1.0.0 release across a range of seeds and settings.

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const fixture = require("./fixtures/v1-cases");
const { runV1Case } = require("./helpers/run-v1");
const golden = require("./fixtures/v1-golden.json");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "mutator.js"), "utf8");

for (const c of fixture.cases) {
  test(`v1 reproduces v1.0.0 output: ${c.name}`, () => {
    assert.deepEqual(runV1Case(source, root, fixture, c), golden.cases[c.name]);
  });
}
