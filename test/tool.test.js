"use strict";
// Contract tests for the v2 Transformation tool (mutator-tool.js): how it maps
// Live's MIDI Tool context onto the engine, and Live's rule that every apply
// gets exactly one notes dictionary back.

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadMaxScript } = require("./helpers/max-sandbox");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "mutator-tool.js"), "utf8");

// A fresh tool, with `params` sent the way the device's dials send them.
function loadTool(params = {}, globals = {}) {
  const tool = loadMaxScript(source, { dir: root, globals });
  for (const [name, value] of Object.entries(params)) tool.ctx[name](value);
  return tool;
}

// Live requires exactly one notes dictionary back per apply.
function onlyOutput(tool) {
  assert.equal(tool.outputs.length, 1, "expected exactly one dictionary out");
  assert.equal(tool.outputs[0].index, 0);
  return tool.outputs[0].dict.notes;
}

const note = (note_id, pitch, start_time, duration = 0.25, velocity = 100) => ({
  note_id,
  pitch,
  start_time,
  duration,
  velocity,
  mute: 0,
  probability: 1,
  velocity_deviation: 0,
  release_velocity: 64,
});

const D_MINOR_SCALE = { scale_mode: 1, root_note: 2, scale_intervals: [0, 2, 3, 5, 7, 8, 10], scale_name: "Minor" };
const D_MINOR_PITCH_CLASSES = new Set([2, 4, 5, 7, 9, 10, 0]);
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

// The joined dictionary that live.miditool.in + dict.join deliver: the
// selected notes plus Live's context, with every documented key present.
function applyDict({ notes, selection, grid = 0.25, seed = 1234567 }) {
  return {
    notes,
    clip: {
      time_selection_start: selection[0],
      time_selection_end: selection[1],
      insert_marker_time: selection[0],
      first_note_start: Math.min(...notes.map((n) => n.start_time)),
      last_note_end: Math.max(...notes.map((n) => n.start_time + n.duration)),
      lowest_pitch: Math.min(...notes.map((n) => n.pitch)),
      highest_pitch: Math.max(...notes.map((n) => n.pitch)),
    },
    scale: D_MINOR_SCALE,
    grid: { interval: grid, enabled: 1 },
    seed,
  };
}

test("passes the selection back unchanged and reports the error if mutation throws", () => {
  const failingEngine = {
    mutateNotes() {
      throw new Error("boom");
    },
    mulberry32: () => () => 0.5,
  };
  const tool = loadTool({ amount: 100 }, { require: () => failingEngine });
  tool.ctx.msg_dictionary(applyDict({ notes: [note(1, 62, 4), note(2, 65, 5)], selection: [4, 8] }));
  assert.deepEqual(onlyOutput(tool), [note(1, 62, 4), note(2, 65, 5)]);
  assert.ok(
    tool.posts.some((p) => p.includes("boom")),
    `error not reported to the Max Console: ${JSON.stringify(tool.posts)}`,
  );
});

test("mutates within the clip's scale from Live's context", () => {
  const notes = [note(1, 62, 0), note(2, 65, 1), note(3, 69, 2), note(4, 72, 3), note(5, 74, 4)];
  for (const seed of SEEDS) {
    const tool = loadTool({ amount: 100, drift: 2 });
    tool.ctx.msg_dictionary(applyDict({ notes, selection: [0, 8], seed }));
    for (const n of onlyOutput(tool)) {
      assert.ok(D_MINOR_PITCH_CLASSES.has(n.pitch % 12), `seed ${seed}: pitch ${n.pitch} is outside D minor`);
    }
  }
});

test("keeps added notes inside the time selection", () => {
  const notes = [note(1, 62, 4, 1), note(2, 65, 5, 1), note(3, 69, 6, 1)];
  for (const seed of SEEDS) {
    const tool = loadTool({ amount: 0, addprob: 100 });
    tool.ctx.msg_dictionary(applyDict({ notes, selection: [4, 8], seed }));
    const added = onlyOutput(tool).slice(3);
    assert.ok(added.length > 0, `seed ${seed}: nothing was added`);
    for (const n of added) {
      assert.ok(n.start_time >= 4 && n.start_time + n.duration <= 8, `seed ${seed}: ${n.start_time}+${n.duration}`);
    }
  }
});

test("without a time selection, keeps added notes within the selected notes' span", () => {
  // The notes span beats 4 to 6.25; Live reports an empty time selection.
  const notes = [note(1, 62, 4, 1), note(2, 65, 5), note(3, 69, 6)];
  for (const seed of SEEDS) {
    const tool = loadTool({ amount: 0, addprob: 100 });
    tool.ctx.msg_dictionary(applyDict({ notes, selection: [0, 0], seed }));
    const added = onlyOutput(tool).slice(3);
    assert.ok(added.length > 0, `seed ${seed}: nothing was added`);
    for (const n of added) {
      assert.ok(n.start_time >= 4 && n.start_time + n.duration <= 6.25, `seed ${seed}: ${n.start_time}+${n.duration}`);
    }
  }
});

test("nudges notes by Live's grid step", () => {
  const seen = new Set();
  for (const seed of SEEDS) {
    const tool = loadTool({ amount: 100, timing: 100, delprob: 0, addprob: 0 });
    tool.ctx.msg_dictionary(applyDict({ notes: [note(1, 62, 4)], selection: [4, 8], grid: 0.5, seed }));
    const [n] = onlyOutput(tool);
    assert.ok([4, 4.5].includes(n.start_time), `seed ${seed}: start ${n.start_time}`);
    seen.add(n.start_time);
  }
  assert.ok(seen.has(4.5), "no note was ever nudged");
});

const SEED_NOTES = [note(1, 62, 0), note(2, 65, 1), note(3, 69, 2), note(4, 72, 3)];

function runWithSeeds(toolSeed, liveSeed) {
  const tool = loadTool({ amount: 100, drift: 3, seed: toolSeed });
  tool.ctx.msg_dictionary(applyDict({ notes: SEED_NOTES, selection: [0, 8], seed: liveSeed }));
  return onlyOutput(tool);
}

test("a nonzero Seed gives the same result whatever seed Live supplies", () => {
  assert.deepEqual(runWithSeeds(42, 111), runWithSeeds(42, 222));
});

test("with Seed 0, Live's seed decides: the same one repeats, a new one changes it", () => {
  assert.deepEqual(runWithSeeds(0, 111), runWithSeeds(0, 111));
  assert.notDeepEqual(runWithSeeds(0, 111), runWithSeeds(0, 222));
});
