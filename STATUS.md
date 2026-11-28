# ButtChimera — Status

Last updated: Nov 28, 2026 (13:35 PST)

## Phase
**All v1 milestones complete and installed on Garth's Mac — awaiting his hands-on test in Ableton Live.** Everything is pushed to `Garthnesss/buttchimera`.

## Verified state
- **M0 — Clone + docs:** pushed @ `cb4f6c3`; Mac copy at `~/Projects/ButtChimera`.
- **M1 — Flatus engine ported** (`5c370a7`): upstream CHIMERA PR #66's `flatus.rs` + tests, zero adaptations. `cargo test -p chimera`: 324 passed; the ported golden reproduces upstream audio **bit-exactly**.
- **M2 — `hole_shape` control** (`2bb8354`): −1 slit ↔ +1 puckered valve geometry at constant section; bit-exact at default. Measured: centroid 2,887 Hz (slit) vs 2,262 Hz (puckered). Preset renders measured here: Squeak ≈279 Hz/0.12 s, Rumble ≈118 Hz/0.51 s (upstream's CLI-method numbers: 316/0.17, 164/1.07 — same ballpark, different estimator; exact parity not claimed).
- **M3 — Wireframe butt UI** (`2bb8354`): `ButtView.tsx` — cheeks/hole deform from live telemetry, drag cheeks = spread, drag hole ↔ shape, ↕ clench; call pads in view. Captures in `captures/` (idle + mid-Squeak at 48 cmH₂O). Web app opens on ButtView; dev server verified running on the Mac (HTTP 200 at 127.0.0.1:5317).
- **M4a — Identity** (`976f081`): CLAP `com.elfworks.buttchimera`, AU `aumu BuCh ElfW`, bundles `ButtChimera.*`; sits side-by-side with ElfChimera and upstream CHIMERA on the Mac (all three present in both plug-in folders).
- **M4b — Plugin Flatus mode** (`ed1e317`): `CreatureVoice(flatulence)` embedded in the plugin core; MIDI notes play calls (velocity ≈ push) or gate Held voice; 9 automatable `flatus_*` params; ButtView is the plugin page. Plugin tests 66/66; headless host proof through the real bridge: Rumble RMS 0.0185, Squeak RMS 0.1194.
- **Mac install (Nov 28):** `macos/build.sh --install` completed; `ButtChimera.vst3/.component/.clap` in `~/Library/Audio/Plug-Ins/{VST3,Components,CLAP}`; universal arm64+x86_64; `codesign --verify --deep` OK on VST3 + AU; bundle IDs verified from the installed plists.
- **Known limit:** `auval -v aumu BuCh ElfW` over SSH reports "didn't find the component" — the established SSH-session limitation on this Mac (the known-working ElfChimera AU is equally invisible there). The AU proof is Live's own scan in Garth's GUI session.

## Open decisions (Garth's call)
- His verdict after testing in Live: feel, levels, default call, and whether the web-first or plugin-first surface becomes primary.

## Next actions
- Garth: open Ableton Live, rescan, load **ButtChimera** on a MIDI track, pick the **Flatus** mode, play notes.
- Muse: act on his test verdict; run `bun run lint:layout` on the Mac (not runnable on the VM); consider the 31-recording validation harness (ROADMAP M4, deferred past v1 delivery).
