"use strict";
// Shared inputs for the v1 seed-stability test and the script that generates
// its golden file. Changing anything here invalidates v1-golden.json —
// regenerate it with `npm run golden:v1`.

const note = (note_id, pitch, start_time, duration, velocity) => ({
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

// Two-bar acid bassline in D minor, shaped as Live's get_notes_extended returns it.
const clip = {
  name: "Acid Bass",
  length: 8,
  notes: [
    note(1, 38, 0.0, 0.25, 110),
    note(2, 38, 0.5, 0.25, 90),
    note(3, 50, 0.75, 0.25, 120),
    note(4, 41, 1.5, 0.5, 100),
    note(5, 38, 2.0, 0.25, 110),
    note(6, 45, 2.75, 0.25, 95),
    note(7, 43, 3.5, 0.5, 105),
    note(8, 38, 4.0, 0.25, 110),
    note(9, 48, 4.75, 0.25, 85),
    note(10, 50, 5.5, 0.25, 120),
    note(11, 46, 6.0, 0.75, 100),
    note(12, 45, 7.0, 0.5, 90),
  ],
};

// Source clip in slot 0 of track 1; eight slots, slot 2 already occupied so
// the adapter has to skip it.
const live = { trackIndex: 1, sourceSlot: 0, slotCount: 8, filledSlots: [2] };

const cases = [
  {
    name: "defaults in D minor",
    rootNote: 2,
    scaleName: "Minor",
    params: { amount: 50, drift: 2, delprob: 10, addprob: 10, timing: 0, variations: 4, seed: 4821 },
  },
  {
    name: "acid mangler in D minor",
    rootNote: 2,
    scaleName: "Minor",
    params: { amount: 80, drift: 4, delprob: 25, addprob: 30, timing: 30, variations: 3, seed: 7 },
  },
  {
    name: "subtle in A major pentatonic",
    rootNote: 9,
    scaleName: "Major Pentatonic",
    params: { amount: 30, drift: 1, delprob: 5, addprob: 5, timing: 0, variations: 2, seed: 99999 },
  },
  {
    name: "unknown scale falls back to chromatic",
    rootNote: 2,
    scaleName: "Not A Real Scale",
    params: { amount: 50, drift: 2, delprob: 10, addprob: 10, timing: 0, variations: 1, seed: 123 },
  },
  {
    name: "more variations than empty slots",
    rootNote: 2,
    scaleName: "Minor",
    params: { amount: 50, drift: 2, delprob: 10, addprob: 10, timing: 0, variations: 8, seed: 555 },
  },
];

module.exports = { clip, live, cases };
