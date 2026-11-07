"use strict";
// engine.js — MIDI Mutator's mutation engine, shared by the v1 device
// (mutator.js) and the v2 Transformation tool (mutator-tool.js).
//
// Pure CommonJS with no Max or Live globals, so it loads under Max's [v8] via
// require() and under Node for the tests.
//
// The order of rng() draws is load-bearing: a seed must keep producing the
// same variations it did in v1.0.0 (test/v1-adapter.test.js). Don't reorder.

const CHROMATIC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/**
 * Returns mutated copies of `notes`.
 *
 * opts.rootNote, opts.intervals  scale (semitones from the root); missing or
 *                                empty intervals mean chromatic
 * opts.start, opts.end           time range nudges and additions stay inside
 * opts.grid                      grid step in beats
 * opts.amount                    % of notes eligible to mutate
 * opts.drift                     max pitch move, in scale steps
 * opts.delprob                   % chance an eligible note is deleted
 * opts.addprob                   notes added, as % of the source count
 * opts.timing                    % chance an eligible note is nudged a step
 *
 * Untouched and mutated notes keep their note_id; added notes have none.
 */
function mutateNotes(notes, opts, rng) {
  const intervals = opts.intervals && opts.intervals.length ? opts.intervals : CHROMATIC;
  const allowed = allowedPitches(opts.rootNote, intervals);
  const { start, end, grid } = opts;
  const out = [];

  // Never delete below 40% of the source notes.
  const minKeep = Math.max(1, Math.ceil(notes.length * 0.4));
  let mayDelete = notes.length - minKeep;

  for (const n of notes) {
    const eligible = rng() * 100 < opts.amount;

    if (eligible && mayDelete > 0 && rng() * 100 < opts.delprob) {
      mayDelete--;
      continue;
    }

    const c = cloneNote(n);
    if (eligible) {
      c.pitch = driftPitch(c.pitch, allowed, opts.drift, rng);
      c.velocity = clamp(Math.round(c.velocity + (rng() - 0.5) * 16), 1, 127);
      if (rng() * 100 < opts.timing) {
        const t = c.start_time + (rng() < 0.5 ? -grid : grid);
        if (t >= start && t < end) c.start_time = t;
      }
    }
    out.push(c);
  }

  // Additions are clones of existing notes displaced in time and pitch, so new
  // material inherits the clip's own velocities and lengths.
  const nAdd = Math.round((notes.length * opts.addprob) / 100);
  const slots = Math.max(1, Math.round((end - start) / grid));
  for (let a = 0; a < nAdd; a++) {
    const src = notes[Math.floor(rng() * notes.length)];
    const c = cloneNote(src);
    delete c.note_id; // a new note: Live must add it, not move an existing one
    c.start_time = start + Math.floor(rng() * slots) * grid;
    c.duration = Math.min(src.duration, end - c.start_time);
    c.pitch = driftPitch(src.pitch, allowed, opts.drift, rng);
    if (c.duration > 0 && !collides(out, c)) out.push(c);
  }

  return out;
}

function driftPitch(pitch, allowed, drift, rng) {
  const idx = nearestIndex(allowed, pitch);
  const steps = 1 + Math.floor(rng() * drift);
  const dir = rng() < 0.5 ? -1 : 1;
  return allowed[clamp(idx + dir * steps, 0, allowed.length - 1)];
}

// Ties go to the lower pitch (first match), as in v1.
function nearestIndex(sorted, v) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < sorted.length; i++) {
    const d = Math.abs(sorted[i] - v);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

function allowedPitches(root, intervals) {
  const out = [];
  for (let p = 0; p < 128; p++) {
    if (intervals.indexOf((((p - root) % 12) + 12) % 12) !== -1) out.push(p);
  }
  return out;
}

// Copies every Live note field as-is, defaulting only fields that are absent.
function cloneNote(n) {
  const c = {
    pitch: n.pitch,
    start_time: n.start_time,
    duration: n.duration,
    velocity: n.velocity,
    mute: n.mute ?? 0,
    probability: n.probability ?? 1,
    velocity_deviation: n.velocity_deviation ?? 0,
    release_velocity: n.release_velocity ?? 64,
  };
  if (n.note_id !== undefined) c.note_id = n.note_id;
  return c;
}

function collides(list, note) {
  return list.some((o) => o.pitch === note.pitch && Math.abs(o.start_time - note.start_time) < 0.01);
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

// Small, fast seeded RNG: the same seed always gives the same sequence.
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

module.exports = { mutateNotes, mulberry32 };
