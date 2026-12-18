// mutator-tool.js — MIDI Mutator v2 (Live 12 MIDI Transformation tool).
// Runs in a [v8] object fed by live.miditool.in (notes + context, joined by
// dict.join) and answering into live.miditool.out.
//
// Live hands a Transformation only the SELECTED notes and writes back only
// what it returns, so selecting notes is how you choose what mutates.
//
// Live requires every apply to be answered with one notes dictionary, so
// msg_dictionary always outputs exactly once — on any failure it passes the
// selection back unchanged rather than dropping it.

autowatch = 1;
inlets = 1;
outlets = 1;

// autowatch reloads this file only; after editing engine.js, re-save this
// file or reload the device to pick the change up.
var engine = require("engine.js");

// Parameters — set from the device UI via [prepend <name>] → [v8]. Defaults
// must match the dials' initial values in midi_mutator_tool.maxpat.
var params = {
  amount: 50,   // % of selected notes eligible to mutate
  drift: 2,     // max pitch move, in scale steps
  delprob: 10,  // % chance an eligible note is deleted
  addprob: 10,  // notes added, as % of the selected count
  timing: 0,    // % chance an eligible note is nudged one grid step
  seed: 0       // 0 = follow Live's per-apply seed
};

function amount(v)  { params.amount = clamp(v, 0, 100); }
function drift(v)   { params.drift = clamp(Math.round(v), 1, 7); }
function delprob(v) { params.delprob = clamp(v, 0, 100); }
function addprob(v) { params.addprob = clamp(v, 0, 100); }
function timing(v)  { params.timing = clamp(v, 0, 100); }
function seed(v)    { params.seed = Math.max(0, Math.round(v)); }

var DEFAULT_GRID = 0.25;

// One apply: the selected notes plus Live's clip, scale and grid context.
function msg_dictionary(d) {
  var notes = Array.isArray(d.notes) ? d.notes : [];
  var out = notes;
  try {
    if (notes.length > 0) {
      var range = timeRange(d.clip || {}, notes);
      var scale = d.scale || {};
      out = engine.mutateNotes(notes, {
        rootNote: scale.root_note || 0,
        intervals: scale.scale_intervals,
        start: range.start,
        end: range.end,
        grid: d.grid && d.grid.interval > 0 ? d.grid.interval : DEFAULT_GRID,
        amount: params.amount,
        drift: params.drift,
        delprob: params.delprob,
        addprob: params.addprob,
        timing: params.timing
      }, engine.mulberry32(seedFor(d.seed)));
    }
  } catch (e) {
    post("MIDI Mutator: mutation failed, selection left unchanged — " + e + "\n");
    out = notes;
  }
  outlet_dictionary(0, { notes: out });
}

// The span nudges and additions must stay inside: the time selection, or the
// selected notes' own span when there isn't one.
function timeRange(clip, notes) {
  if (clip.time_selection_end > clip.time_selection_start) {
    return { start: clip.time_selection_start, end: clip.time_selection_end };
  }
  var start = Infinity;
  var end = -Infinity;
  for (var i = 0; i < notes.length; i++) {
    start = Math.min(start, notes[i].start_time);
    end = Math.max(end, notes[i].start_time + notes[i].duration);
  }
  return { start: start, end: end };
}

// A nonzero Seed is used as-is, so results are reproducible. Seed 0 follows
// the seed Live supplies, which changes on each apply cycle.
function seedFor(liveSeed) {
  if (params.seed > 0) return params.seed;
  var s = Number(liveSeed);
  if (!Number.isFinite(s)) return Math.floor(Math.random() * 4294967296);
  return Number.isInteger(s) ? s : Math.floor(s * 4294967296);
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
