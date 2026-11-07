# MIDI Mutator

Max for Live devices that take a MIDI clip you already like and breed
variations of it — in key, in rhythm, and recognisably related to the original.

Not an arpeggiator. Not a melody generator. It treats your existing clip as
source material and evolves it, so the output sounds like *your* riff mutated
rather than dice rolled in a scale.

It comes in two forms that share one mutation engine:

- **MIDI Mutator** (a MIDI effect) — press **Mutate** and N variation clips
  appear in the empty slots below the source. Good for auditioning candidates
  side by side.
- **MIDI Mutator Tool** (a MIDI Transformation, in the clip editor's Transform
  tab) — mutates the notes you've **selected**, in place. Anything you don't
  select is locked. Good for "keep this, re-roll that".

![The MIDI Mutator device in Ableton Live 12](docs/device.png)

## Why

There's a well-worn gap in the Ableton ecosystem: plenty of tools *generate*
MIDI from nothing, and plenty *transform* it deterministically, but very few
let you keep a phrase you wrote and push it around under controlled randomness
— the Elektron-style "lock the parts you like, re-roll the rest" workflow.
The tools that got close are either abandoned, hardware, or arpeggiator-shaped.

This is a small, hackable attempt at that missing piece. The mutation model is
~120 lines of readable JavaScript in [`engine.js`](engine.js) — change the
rules there and both devices pick it up.

## Status

- **MIDI Mutator — working**, released as v1.0.0. Session clips only.
- **MIDI Mutator Tool — new, awaiting its first test in Live.** The code is
  covered by automated tests, but these behaviours are expected from Live's
  documentation and still need confirming in Live itself:
  - [ ] The MIDI Mutator device still loads after the engine moved into
        `engine.js` (Max's `require()` finds it next to the device).
  - [ ] Unselected notes are left untouched, and deleted selected notes
        really disappear.
  - [ ] The scale the tool follows is the clip's own, and a clip with no
        scale set mutates chromatically.
  - [ ] Within one apply, turning a knob re-mutates from the original
        selection instead of stacking mutations.
  - [ ] Loading the tool doesn't apply a mutation by itself.
  - [ ] The control layout fits the Transform panel.

## Requirements

- **Ableton Live 12** Suite, or Live 12 Standard + the Max for Live add-on.
  The Transformation tool needs **Live 12.2 or later**.
- Max 8.6+ — bundled with Live 12, nothing extra to install.

Built and tested on Windows; nothing in it is platform-specific.

## Install

### MIDI Mutator (MIDI effect)

**Option A — prebuilt device (fastest).**

1. Download or clone this repo.
2. In Live's browser sidebar, scroll to **Places → Add Folder…** and add the
   repo folder.
3. Drag **`MIDI Mutator.amxd`** onto any MIDI track.

> **Keep the files together.** The device loads `mutator.js`, which loads
> `engine.js`, from the folder next to it. Copying the `.amxd` alone into
> your User Library will break it.

**Option B — build it from the patch.** Max for Live devices have to be saved
from inside Live, so the source ships as a `.maxpat` you paste in once:

1. In Live's browser: **Max for Live → Max MIDI Effect**, drag it onto a MIDI
   track.
2. Click the device's **Edit** button (pencil icon) to open the Max editor.
3. **Edit → Select All → Delete** to clear the template.
4. **File → Open…** → `midi_mutator.maxpat`.
5. In that window make sure **View → Presentation is OFF** — otherwise Select
   All grabs only the UI knobs and silently skips the engine. You should see
   ~20 objects including `v8 mutator.js`, `midiin`/`midiout`, and a row of
   `prepend` objects. Then **Select All → Copy**, close the window, and
   **Paste** into the empty device patcher.
6. Turn the polished UI back on: click empty canvas so **nothing** is selected,
   open **View → Inspector Window** (Ctrl+Shift+I) for the *patcher's*
   attributes, and tick **Open in Presentation**. Skip this and Live draws the
   raw patching view with the dials cropped off the bottom.
7. **File → Save As…** → save as `MIDI Mutator.amxd` **into this folder**, next
   to `mutator.js` and `engine.js`.
8. Close the editor.

### MIDI Mutator Tool (Transformation)

Live keeps MIDI Tools in your User Library, away from the scripts they load,
so there's one extra setup step: telling Max where the scripts live.

1. **Add the repo folder to Max's search path** (one time). In any Max editor
   window: **Options → File Preferences**, click **+** to add a path, and
   choose the repo folder. This lets the tool find `mutator-tool.js` and
   `engine.js`.
2. Open any MIDI clip and go to the clip editor's **Transform** tab. In the
   tool dropdown, choose **Max MIDI Transformation**, then click its **Edit**
   button to open the Max editor.
3. **Edit → Select All → Delete** to clear the template.
4. **File → Open…** → `midi_mutator_tool.maxpat`. As above, make sure
   **View → Presentation is OFF**, then **Select All → Copy**, close the
   window, and **Paste** into the empty patcher. You should see
   `live.miditool.in`, `dict.join`, `v8 mutator-tool.js` and
   `live.miditool.out` among the objects.
5. Tick **Open in Presentation** exactly as in step 6 above.
6. **File → Save As…** → name it `MIDI Mutator Tool`, keeping the location Live
   suggests (the Max Transformations folder in your User Library). It now
   appears in the Transform tab's dropdown.

## Quick start

### MIDI Mutator

1. Set Live's **Key & Scale** (top-left of the control bar). This device reads
   the *global* setting, not the clip's own scale.
2. Put the device on a MIDI track.
3. Make sure there are **empty clip slots below** your source clip — that's
   where variations get written.
4. **Double-click the source clip** so it opens in the clip detail view. The
   device acts on whatever is focused there.
5. Press **Mutate**. New clips appear, named `<clip name> m<seed>.<n>`.

Don't like them? Delete and press again — with **Seed = 0** every press rolls
fresh dice.

### MIDI Mutator Tool

1. Open a MIDI clip and **select the notes you want to mutate** (Ctrl+A for
   all of them). Unselected notes are never touched.
2. In the **Transform** tab, choose **MIDI Mutator Tool**.
3. Turn a knob or click **Apply**. Knob turns re-mutate from your original
   selection, so you can sweep Amount or Drift and hear the result change.
4. **Re-roll** picks a new random Seed for a fresh take on the same settings.
   Ctrl+Z backs out.

The tool follows the scale Live reports for the clip, and nudges notes by the
clip editor's current grid.

## Controls

| Control | Range | What it does |
|---|---|---|
| **Amount** | 0–100% | Fraction of notes eligible for mutation. The rest pass through untouched — this is the "retain the original" knob. |
| **Drift** | 1–7 | Maximum pitch move, in *scale degrees* (not semitones). 1–2 stays melodic. |
| **Delete** | 0–100% | Chance an eligible note is removed. Hard floor at 40% of the original note count, so a clip can't collapse to nothing. |
| **Add** | 0–100% | New notes as a percentage of the original count. Additions are cloned from existing notes, not invented. |
| **Timing** | 0–100% | Chance an eligible note is nudged one grid step: a 16th in MIDI Mutator, the clip editor's grid in the Tool. 0 = rhythm fully preserved. |
| **Seed** | 0–99999 | Any value above 0 is reproducible. At 0, MIDI Mutator rolls new dice every press and the Tool follows the seed Live supplies for each apply. |
| **Vars** | 1–8 | *MIDI Mutator only.* How many variation clips to write per press. |
| **Re-roll** | — | *Tool only.* Sets Seed to a new random value and re-applies. |

### Starting recipes

| Goal | Amount | Drift | Delete | Add | Timing |
|---|---|---|---|---|---|
| Subtle section variation | 30% | 1 | 5% | 5% | 0 |
| B-section generator | 60% | 2 | 15% | 15% | 0 |
| Acid mangler | 80% | 3–4 | 25% | 30% | 30% |

Found one you love? Mutate **that** — mutations of mutations is where it gets
interesting. MIDI Mutator writes the seed into the clip name, so you can always
regenerate a family.

## How the mutation works

The design goal is *recognisable* variation, so the engine deliberately avoids
uniform randomness:

- **Partial eligibility.** Only `Amount` percent of notes are candidates at
  all. Everything else is copied verbatim, which preserves the skeleton.
- **Scale-degree drift.** Pitches move by 1..`Drift` steps along the scale, not
  by semitones — so mutations land in key by construction rather than being
  quantised after the fact.
- **Derived additions.** New notes are clones of existing notes, displaced in
  time and pitch. Additions inherit the clip's own velocity and duration
  character instead of introducing foreign material.
- **Floored deletion.** Deletion can never take a clip below 40% of its
  original notes.
- **Seeded RNG.** A `mulberry32` generator means a given seed always produces
  the same family of variations — reproducible, and diffable while tuning.

MIDI Mutator looks up the global scale's intervals in the `SCALES` table in
`mutator.js`; the Tool gets them directly from Live. Either way, unknown or
missing scales fall back to chromatic rather than failing.

## Troubleshooting

Open the Max Console (device **Edit** button → **Window → Max Console**). Both
devices narrate themselves there — on success MIDI Mutator prints
`wrote 4 variation(s) in D Minor (seed 4821)`.

| Symptom | Cause |
|---|---|
| `no clip selected` | No clip focused in the detail view — double-click one. |
| `Arrangement clips aren't supported yet` | MIDI Mutator is Session view only. |
| `ran out of empty slots` | Add scenes below the source clip. |
| `clip needs at least 2 notes` | Single-note clips have nothing to vary. |
| `can't find file mutator-tool.js` / `engine.js` | The repo folder isn't on Max's search path — see Tool install step 1. |
| Tool does nothing | No notes are selected; a Transformation only touches the selection. |
| `mutation failed, selection left unchanged` | A bug — the Tool kept your notes safe. Please open an issue with the console message. |
| UI cropped, raw objects visible | Patcher's **Open in Presentation** is off — see install step 6. |
| Variations in the wrong key | MIDI Mutator reads the **global** Key & Scale; check it matches the clip. |

Dual monitors: Live's second window works fine — MIDI Mutator reads Live's
single global "focused clip", so it doesn't matter which screen the clip is on.

## Development

```
engine.js          the mutation model; pure CommonJS, shared by both devices
mutator.js         MIDI Mutator: reads the key and clip, writes variation clips
mutator-tool.js    MIDI Mutator Tool: maps Live's MIDI Tool context to the engine
*.maxpat           device patches (paste into a Max device; see Install)
test/              Node test suite
```

Run the tests with Node 22 or later:

```bash
npm test
```

The suite covers the engine's contract, the Tool's mapping of Live's context,
and seed stability: MIDI Mutator must reproduce the tagged v1.0.0 release's
output exactly, so seeds people wrote down keep working. Those expectations
live in `test/fixtures/v1-golden.json`, generated from `git show
v1.0.0:mutator.js` by `npm run golden:v1` — never from the working copy.

Both scripts hot-reload when saved, but `autowatch` doesn't follow `require()`:
after editing `engine.js`, re-save the device's script or reload the device.

## Roadmap

- **Prebuilt Tool.** Ship a ready-made, frozen `MIDI Mutator Tool.amxd` in
  releases so the Tool installs without the search-path step.
- **Harmony mode.** Scale-aware 3rds/6ths stacked on the mutated line; chord
  pads extracted from the strongest beats.
- **Markov extrapolation.** Learn the source clip's interval and rhythm
  transitions, then *extend* it (2 bars → 8) in the same character.
- **Rhythm modes.** Rotate, half/double time, euclidean redistribution —
  rather than only single-step nudges.
- Arrangement clip support for MIDI Mutator.

## Contributing

Issues and PRs welcome, especially: scale table additions, mutation strategies
that preserve musicality, and reports of what the output *sounds* like at
various settings — that's the hard part to test.

## License

MIT — see [LICENSE](LICENSE).
