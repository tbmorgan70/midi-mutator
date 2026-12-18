"use strict";
// Contract tests for the shared mutation engine. Expected values are derived
// by hand (scale pitch classes, neighbouring pitches, grid points), never
// computed with engine code.

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mutateNotes, mulberry32 } = require("../engine.js");

// A note shaped exactly as Live hands it over.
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

// D minor: D E F G A Bb C.
const D_MINOR = { rootNote: 2, intervals: [0, 2, 3, 5, 7, 8, 10] };
const D_MINOR_PITCH_CLASSES = new Set([2, 4, 5, 7, 9, 10, 0]);

// Every mutation switched off; each test turns on only what it exercises.
const OFF = { ...D_MINOR, start: 0, end: 8, grid: 0.25, amount: 0, drift: 1, delprob: 0, addprob: 0, timing: 0 };

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

test("amount 0 passes every note through untouched", () => {
  const notes = [note(1, 38, 0), note(2, 41, 1, 0.5, 90), { ...note(3, 45, 2), release_velocity: 0 }];
  const out = mutateNotes(notes, { ...OFF, amount: 0 }, mulberry32(1));
  assert.deepEqual(out, [
    { note_id: 1, pitch: 38, start_time: 0, duration: 0.25, velocity: 100, mute: 0, probability: 1, velocity_deviation: 0, release_velocity: 64 },
    { note_id: 2, pitch: 41, start_time: 1, duration: 0.5, velocity: 90, mute: 0, probability: 1, velocity_deviation: 0, release_velocity: 64 },
    { note_id: 3, pitch: 45, start_time: 2, duration: 0.25, velocity: 100, mute: 0, probability: 1, velocity_deviation: 0, release_velocity: 0 },
  ]);
});

test("mutated pitches always land in the scale, even from off-scale sources", () => {
  // 61 (C#), 63 (Eb) and 66 (F#) are outside D minor.
  const notes = [note(1, 61, 0), note(2, 62, 1), note(3, 63, 2), note(4, 66, 3), note(5, 69, 4)];
  for (const seed of SEEDS) {
    const out = mutateNotes(notes, { ...OFF, amount: 100, drift: 3 }, mulberry32(seed));
    for (const n of out) {
      assert.ok(D_MINOR_PITCH_CLASSES.has(n.pitch % 12), `seed ${seed}: pitch ${n.pitch} is outside D minor`);
    }
  }
});

test("drift 1 moves a mutated note exactly one scale step, in either direction", () => {
  // D4 (62) sits between C4 (60) and E4 (64) in D minor.
  const seen = new Set();
  for (const seed of SEEDS) {
    const [out] = mutateNotes([note(1, 62, 0)], { ...OFF, amount: 100, drift: 1 }, mulberry32(seed));
    assert.ok([60, 64].includes(out.pitch), `seed ${seed}: got ${out.pitch}`);
    seen.add(out.pitch);
  }
  assert.deepEqual([...seen].sort(), [60, 64]);
});

test("deletion keeps at least 40% of the source notes, rounded up", () => {
  // 40% of 7 is 2.8, so 3 notes must survive even when every note is a deletion candidate.
  const notes = [0, 1, 2, 3, 4, 5, 6].map((i) => note(i + 1, 62, i));
  for (const seed of SEEDS) {
    const out = mutateNotes(notes, { ...OFF, amount: 100, delprob: 100 }, mulberry32(seed));
    assert.equal(out.length, 3, `seed ${seed}`);
  }
});

test("added notes sit on the grid inside the range and carry no note_id", () => {
  // Range [4, 8) on a half-beat grid; sources D4, F4 and A4 with drift 1.
  const notes = [note(1, 62, 4, 1), note(2, 65, 5, 1), note(3, 69, 6, 1)];
  const gridPoints = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5];
  const neighbours = [60, 64, 67, 70]; // one D-minor step from 62, 65 or 69
  for (const seed of SEEDS) {
    const out = mutateNotes(notes, { ...OFF, start: 4, end: 8, grid: 0.5, addprob: 100 }, mulberry32(seed));
    const added = out.slice(3);
    assert.ok(added.length > 0, `seed ${seed}: nothing was added`);
    for (const n of added) {
      assert.equal("note_id" in n, false, `seed ${seed}: added note carries note_id ${n.note_id}`);
      assert.ok(gridPoints.includes(n.start_time), `seed ${seed}: start ${n.start_time} is off-grid or out of range`);
      assert.ok(n.start_time + n.duration <= 8, `seed ${seed}: note overruns the range end`);
      assert.ok(neighbours.includes(n.pitch), `seed ${seed}: pitch ${n.pitch} is not a scale step from a source`);
    }
  }
});

test("timing nudges move a note one grid step and never before the range start", () => {
  // A note at the range start can only stay put or move one grid step later.
  const seen = new Set();
  for (const seed of SEEDS) {
    const opts = { ...OFF, start: 4, end: 8, grid: 0.5, amount: 100, timing: 100 };
    const [out] = mutateNotes([note(1, 62, 4)], opts, mulberry32(seed));
    assert.ok([4, 4.5].includes(out.start_time), `seed ${seed}: start ${out.start_time}`);
    seen.add(out.start_time);
  }
  assert.ok(seen.has(4.5), "no note was ever nudged");
});

test("mutated notes keep their note_id so Live updates them in place", () => {
  const notes = [note(7, 62, 0), note(8, 65, 1), note(9, 69, 2)];
  const out = mutateNotes(notes, { ...OFF, amount: 100 }, mulberry32(3));
  assert.deepEqual(
    out.map((n) => n.note_id),
    [7, 8, 9],
  );
});

test("missing or empty scale intervals fall back to chromatic", () => {
  // Chromatically, D4 (62) is one step from C#4 (61) and Eb4 (63).
  for (const intervals of [undefined, []]) {
    for (const seed of SEEDS) {
      const [out] = mutateNotes([note(1, 62, 0)], { ...OFF, intervals, amount: 100, drift: 1 }, mulberry32(seed));
      assert.ok([61, 63].includes(out.pitch), `intervals ${JSON.stringify(intervals)}, seed ${seed}: got ${out.pitch}`);
    }
  }
});
