"use strict";
// Regenerates v1-golden.json from the TAGGED v1.0.0 release of mutator.js,
// read with `git show` — never from the working copy. The golden therefore
// always describes released v1 behaviour, and re-running this can't bake a
// regression into the fixture. Run with `npm run golden:v1`.

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const fixture = require("./v1-cases");
const { runV1Case } = require("../helpers/run-v1");

const root = path.resolve(__dirname, "..", "..");
const source = execFileSync("git", ["show", "v1.0.0:mutator.js"], { cwd: root, encoding: "utf8" });

const cases = {};
for (const c of fixture.cases) cases[c.name] = runV1Case(source, root, fixture, c);

const out = path.join(__dirname, "v1-golden.json");
fs.writeFileSync(out, JSON.stringify({ generatedFrom: "v1.0.0:mutator.js", cases }, null, 2) + "\n");
console.log(`wrote ${Object.keys(cases).length} cases to ${path.relative(root, out)}`);
