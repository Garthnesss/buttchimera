# ButtChimera — Roadmap

Phases are gated on verification, not dates.

## Milestone 0 — Clone & canonical docs (DONE Nov 28, 2026, local only)
- ElfChimera cloned to the local ButtChimera working copy; four canonical docs rewritten for the new design.
- Done when: docs exist and match Garth's stated direction. ✅ (not yet pushed — push waits for Garth's go)

## Milestone 1 — Port the flatus engine
- Port upstream CHIMERA PR #66's `flatus.rs` creature + its tests into this tree (MIT, credited), adapted as a first-class instrument voice, not a Bestiary side-creature.
- Done when: `cargo test --workspace` passes including the ported flatulence tests (continence, gas conservation, pitch rises with tone / falls with size, longer gas = longer event), and the CLI renders the preset family with measured f0/duration in the ranges the PR reported.

## Milestone 2 — Hole shaping v1
- Aperture + tension + cheek spread as live, automatable controls on the web surface; hole *shape* (round ↔ slit ↔ puckered) as a valve-geometry parameter with a measured effect on the render.
- Done when: a control sweep render set shows each control moving the measured features it claims to move (rendered audio proof, before/after), and no control is a disguised EQ.

## Milestone 3 — The wireframe butt
- 3D wireframe butt view driven by engine telemetry; drag cheeks, pinch/stretch the hole, clench gesture; preset call pads.
- Done when: a rendered capture shows the wireframe deforming from live telemetry while a render plays, and dragging the hole audibly reshapes a held event in a recorded before/after pair.

## Milestone 4 — Plugin + validation
- Rebrand the plugin shell (own bundle IDs, side-by-side with ElfChimera), then run upstream's 31-recording validation harness against this tree's model.
- Done when: plugin loads in Live (auval/host check) and the validation report is written into `docs/` with real numbers, good or bad.

## Explicitly later
- Duet/multi-butt, MIDI "melodic" fart keyboard mapping beyond pitch-by-tone, mobile surface, smell-related anything.
