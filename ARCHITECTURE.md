# ButtChimera — Architecture

## Big picture
Same skeleton as ElfChimera — one pure-Rust engine crate shared by the WASM AudioWorklet web app, the DAW plugin, and a headless CLI — with the vocal tract replaced by an anorectal air system and the head UI replaced by a wireframe butt.

```
gas reservoir (rectal pocket) → sphincter valve → anal canal → cheek valve → gluteal cleft → radiation
   abdominal push drives it      LipReed #1         FDTD tube     LipReed #2      soft-walled slot   dU/dt out
```

## Air-shaping model (the research core)
Directly mapped from how ElfChimera shapes sound with the mouth — articulators → geometry → area function → FDTD resonances — with these substitutions:

| Voice (ElfChimera) | Butt (ButtChimera) |
|---|---|
| Lungs / lung pressure | Rectal gas pocket: finite reservoir, Rayleigh–Plesset wall, abdominal push; event ends when the gas runs out |
| Vocal folds (glottis) | Anal sphincter as the engine's existing `LipReed` (outward-striking valve, `sources/valves.rs`): mass from canal tissue geometry, stiffness from measured anal-canal compliance + sphincter short-range stiffness, preload = tone. No f0 is set anywhere |
| Tongue/lips shaping the tract | **Hole shaping**: aperture, tension (internal involuntary tone + external voluntary command), and hole shape set the valve's rest gap, stiffness and slit width |
| Mouth cavity / lip radiation | Anal canal FDTD tube radiating into the **gluteal cleft**: a soft-walled slot whose gap follows cheek spread |
| (nothing — voice has one valve) | **Cheeks as a second valve**: a second `LipReed` over the ischioanal fat (~23 Hz in upstream's model). Pressed cheeks must be parted by the gas → slow sputter trains; spread cheeks stay open and only move the spectral centroid |
| Aspiration / fricative noise | The engine's existing Reynolds-number turbulence sources at their calibrated gains |
| Wetness (none) | Optional mucus liquid-bridge seal (traction–separation law): holds the closed canal together, makes long events rougher and less periodic. Default dry |

## The wireframe butt (primary surface)
- A 3D wireframe butt (the ElfChimera rig/vector-display design language, new mesh) driven by live engine telemetry: cheek spread, cleft gap, valve gap (magnified, as upstream magnifies ×12), gas pocket size/pressure, flow particles.
- Direct manipulation: drag cheeks apart/together, pinch/stretch the hole, clench. Each gesture writes physical parameters (cheek_spread, tone, aperture shape), never audio effects.
- Encoders/pads for the rest: Push (pressure), Tone (sphincter), Gas (volume), Cheeks, Mucus, Body size. Preset "calls" (Squeak, Rumble, Staccato, Slow Leak, Clench, Quiver/Sputter) are only courses of these parameters over time.

## Key upstream research to port and re-verify
Upstream CHIMERA PR #66 (jamesondh/chimera-vocal-synth, by schani, Nov 2026) already built exactly this creature model (`crates/chimera/src/creatures/flatus.rs`, `docs/flatulence.md`) and validated it against 31 real recordings (59 events, 21 level-free features; final: 34/59 events "close", median distance 0.53 vs the 0.54 real-to-real threshold). ElfChimera forked before it, so it is **not** in our tree. Porting it is Milestone 1's fast path; ButtChimera's original work is the wireframe-butt instrument design on top, plus hole *shape* (not just size) as a first-class control, which upstream does not have.

Measured control behaviour from that PR (to re-verify after porting):
- Tone: f0 172→305 Hz · Push: level +19 dB, duration 7× shorter · Gas: duration 0.24→0.64 s · Body size: f0 345→197 Hz · Cheek spread: spectral centroid only
- Presets: Squeak 316 Hz / 0.17 s · Rumble 164 Hz / 1.07 s, fully periodic · Staccato: five bursts falling as the pocket empties

## Real-time & determinism contract
Inherited unchanged from ElfChimera's AGENTS.md: zero audio-thread allocations, `chimera::math` (`libm`) only, `flush_tiny()` on all decaying state, finite and stable at 16–96 kHz, deterministic renders for golden tests.
