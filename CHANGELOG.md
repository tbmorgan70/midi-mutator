# Changelog

All notable changes to MIDI Mutator are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **MIDI Mutator Tool**, a Live 12 MIDI Transformation for the clip editor's
  Transform tab. It mutates only the selected notes, in place, so unselected
  notes are locked. It follows the clip's scale and grid as Live reports them,
  keeps nudges and additions inside the time selection (or the selected
  notes' span), and adds a Re-roll button. Seed 0 follows Live's per-apply
  seed. If anything goes wrong it hands the selection back unchanged, so Live
  always gets an answer.
- `engine.js`: the mutation model as a pure module shared by both devices.
- Test suite (`npm test`): engine contract tests, Tool context-mapping tests,
  and seed-stability tests pinning MIDI Mutator to the v1.0.0 release.

### Changed

- MIDI Mutator now loads the mutation model from `engine.js`, which must sit
  next to the device alongside `mutator.js`. Its output is unchanged —
  verified against v1.0.0 across five scenarios.

### Fixed

- Copying a note no longer rewrites a release velocity of 0 to 64.

## [1.0.0] — 2026-11-07

First public release.

### Added

- Mutation engine (`mutator.js`) running in a `[v8]` object: reads Live's
  global Key & Scale and the focused Session clip, then writes N seeded
  variations into the empty clip slots below it on the same track.
- Mutation model tuned to preserve the source's character — partial note
  eligibility (Amount), pitch drift measured in scale degrees rather than
  semitones, additions cloned from existing notes, deletion floored at 40%
  of the original note count, and a `mulberry32` seeded RNG so any seed
  reproduces the same family of variations.
- Device UI with Amount, Drift, Delete, Add, Timing, Vars and Seed controls
  plus a Mutate button.
- Scale table covering Live 12's common scales, falling back to chromatic on
  unknown or exotic scales rather than failing.
- Prebuilt `MIDI Mutator.amxd` alongside the `.maxpat` source.
- README with both install paths, controls reference, starting recipes,
  mutation design notes, troubleshooting table and roadmap.

### Known limitations

- Session view only; Arrangement clips are not supported.
- Note locking is all-or-nothing via the Amount control. Per-note locking
  arrives with the planned v2 MIDI Tools port.

[Unreleased]: https://github.com/tbmorgan70/midi-mutator/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/tbmorgan70/midi-mutator/releases/tag/v1.0.0
