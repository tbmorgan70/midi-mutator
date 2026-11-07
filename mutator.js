// mutator.js — MIDI Mutator v1 device: writes variations into clip slots.
// Runs inside a [v8] object in a Max for Live MIDI Effect (Live 12 / Max 8.6+).
//
// What it does:
//   1. Reads the song's global key (root_note + scale_name) from the Live API.
//   2. Reads the currently selected Session clip's notes.
//   3. Generates N mutated copies of the clip into the next empty clip slots
//      on the same track. Mutations are constrained to the song's scale.
//
// The mutation model lives in engine.js, shared with the v2 Transformation
// tool (mutator-tool.js). This file is the Live plumbing around it.

autowatch = 1;

// autowatch reloads this file only; after editing engine.js, re-save this
// file or reload the device to pick the change up.
var engine = require("engine.js");

var GRID = 0.25; // one 16th note, in beats — grid for nudges and added notes

// ---------------------------------------------------------------------------
// Parameters — set from the device UI via [prepend <name>] → [v8]
// Defaults here must match the dials' initial values in the patch.
// ---------------------------------------------------------------------------
var params = {
  amount: 50,     // % of notes eligible for mutation
  drift: 2,       // max pitch move, in scale degrees
  delprob: 10,    // % chance an eligible note is deleted
  addprob: 10,    // new notes added, as % of original note count
  timing: 0,      // % chance an eligible note is nudged by one 16th
  variations: 4,  // how many variation clips to write per Mutate press
  seed: 0         // 0 = fresh random seed every press
};

function amount(v)     { params.amount = clamp(v, 0, 100); }
function drift(v)      { params.drift = clamp(Math.round(v), 1, 7); }
function delprob(v)    { params.delprob = clamp(v, 0, 100); }
function addprob(v)    { params.addprob = clamp(v, 0, 100); }
function timing(v)     { params.timing = clamp(v, 0, 100); }
function variations(v) { params.variations = clamp(Math.round(v), 1, 16); }
function seed(v)       { params.seed = Math.max(0, Math.round(v)); }

// ---------------------------------------------------------------------------
// Scales — pitch-class intervals for Live 12's common scale names.
// Unknown scale names fall back to chromatic so mutation never hard-fails.
// ---------------------------------------------------------------------------
var SCALES = {
  "Major":             [0, 2, 4, 5, 7, 9, 11],
  "Minor":             [0, 2, 3, 5, 7, 8, 10],
  "Dorian":            [0, 2, 3, 5, 7, 9, 10],
  "Mixolydian":        [0, 2, 4, 5, 7, 9, 10],
  "Lydian":            [0, 2, 4, 6, 7, 9, 11],
  "Phrygian":          [0, 1, 3, 5, 7, 8, 10],
  "Locrian":           [0, 1, 3, 5, 6, 8, 10],
  "Whole Tone":        [0, 2, 4, 6, 8, 10],
  "Minor Blues":       [0, 3, 5, 6, 7, 10],
  "Minor Pentatonic":  [0, 3, 5, 7, 10],
  "Major Pentatonic":  [0, 2, 4, 7, 9],
  "Harmonic Minor":    [0, 2, 3, 5, 7, 8, 11],
  "Melodic Minor":     [0, 2, 3, 5, 7, 9, 11],
  "Phrygian Dominant": [0, 1, 4, 5, 7, 8, 10],
  "Hungarian Minor":   [0, 2, 3, 6, 7, 8, 11]
};
var CHROMATIC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

var NOTE_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

// ---------------------------------------------------------------------------
// Entry points
// ---------------------------------------------------------------------------
function bang() { mutate(); }

function mutate() {
  var clip = new LiveAPI("live_set view detail_clip");
  if (!clip || Number(clip.id) === 0) {
    post("MIDI Mutator: no clip selected — double-click a Session MIDI clip first.\n");
    return;
  }

  // Path looks like "live_set tracks 3 clip_slots 2 clip" for Session clips.
  var path = clip.unquotedpath;
  var m = path.match(/live_set tracks (\d+) clip_slots (\d+) clip/);
  if (!m) {
    post("MIDI Mutator: Arrangement clips aren't supported yet — use a Session clip.\n");
    return;
  }
  var trackIdx = parseInt(m[1], 10);
  var slotIdx = parseInt(m[2], 10);

  // --- global key ---
  var song = new LiveAPI("live_set");
  var root = num(song.get("root_note"));
  var scaleName = str(song.get("scale_name"));
  var intervals = SCALES[scaleName] || CHROMATIC;

  // --- source notes ---
  var length = num(clip.get("length"));
  var raw = clip.call("get_notes_extended", 0, 128, 0, length);
  var notes = JSON.parse(raw).notes;
  if (!notes || notes.length < 2) {
    post("MIDI Mutator: clip needs at least 2 notes.\n");
    return;
  }
  var name = str(clip.get("name")) || "Clip";

  // --- write variations into the next empty slots on this track ---
  var track = new LiveAPI("live_set tracks " + trackIdx);
  var nSlots = track.getcount("clip_slots");
  var baseSeed = params.seed > 0 ? params.seed : Math.floor(Math.random() * 100000);

  var written = 0;
  var scan = slotIdx + 1;
  for (var v = 0; v < params.variations; v++) {
    var slot = null;
    while (scan < nSlots) {
      var s = new LiveAPI("live_set tracks " + trackIdx + " clip_slots " + scan);
      scan++;
      if (num(s.get("has_clip")) === 0) { slot = s; break; }
    }
    if (!slot) {
      post("MIDI Mutator: ran out of empty slots after " + written + " variation(s) — add scenes and press Mutate again.\n");
      break;
    }

    var rng = engine.mulberry32(baseSeed + v * 7919);
    var mutated = engine.mutateNotes(notes, {
      rootNote: root, intervals: intervals,
      start: 0, end: length, grid: GRID,
      amount: params.amount, drift: params.drift, delprob: params.delprob,
      addprob: params.addprob, timing: params.timing
    }, rng).map(withoutNoteId);

    slot.call("create_clip", length);
    var newClip = new LiveAPI(slot.unquotedpath + " clip");
    addNotes(newClip, mutated);
    newClip.set("name", name + " m" + baseSeed + "." + (v + 1));
    written++;
  }

  post("MIDI Mutator: wrote " + written + " variation(s) in " +
       NOTE_NAMES[root % 12] + " " + scaleName + " (seed " + baseSeed + ")\n");
}

// Debug helper: send the message "getkey" to print what the device sees.
function getkey() {
  var song = new LiveAPI("live_set");
  var root = num(song.get("root_note"));
  var scaleName = str(song.get("scale_name"));
  post("MIDI Mutator: global key is " + NOTE_NAMES[root % 12] + " " + scaleName +
       (SCALES[scaleName] ? "" : " (unknown scale — falling back to chromatic)") + "\n");
}

// ---------------------------------------------------------------------------
// Live API helpers
// ---------------------------------------------------------------------------

// Variations go into brand-new clips, so the source clip's note IDs don't apply.
function withoutNoteId(n) {
  delete n.note_id;
  return n;
}

function addNotes(clipApi, arr) {
  var payload = { notes: arr };
  try {
    clipApi.call("add_new_notes", payload);
  } catch (e) {
    // Some Max versions want the dict as a JSON string instead of an object.
    clipApi.call("add_new_notes", JSON.stringify(payload));
  }
}

// LiveAPI get() may return a scalar or an array depending on property/version.
function num(x) {
  if (Array.isArray(x)) return Number(x[0]);
  return Number(x);
}

function str(x) {
  if (Array.isArray(x)) return x.join(" ");
  return (x === null || x === undefined) ? "" : String(x);
}

// ---------------------------------------------------------------------------
// Utils
// ---------------------------------------------------------------------------
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
