# ButtChimera — Project Truth

## One line
A physical-modeling fart synthesizer: pressurized gas, a self-oscillating sphincter valve, and a cheek-shaped resonant exit — played by shaping a wireframe butt.

## What it is
- A clone of ElfChimera's Rust airway engine (FDTD branched tube network, `LipReed` valve, Reynolds turbulence, soft-wall radiation) retargeted from the vocal tract to the anorectum.
- The primary instrument surface is a **wireframe butt model**: the player shapes the hole and the cheeks directly, and the geometry — not a filter preset — changes the sound.
- 100% physical modeling: no fart samples, no neural audio. Every sound is gas pressure + valve oscillation + tract/cleft resonance, computed in real time.
- Serious engineering, ridiculous subject. The physics bar is the same as ElfChimera's: parameters carry sources or derivations, and the model gets measured against real recordings.

## What it is not
- Not a sample pack or a whoopee-cushion toy.
- Not a reskin of ElfChimera's voice UI: the head, tongue and mouth are gone. The design centre is the butt wireframe and the hole-shaping interaction.
- Not medical software. Anatomy is a sound model, not a diagnosis tool.

## Non-negotiables
1. **Geometry is the sound.** Shaping the hole (aperture, tension, shape) and spreading/pressing the cheeks must change the simulated geometry/valve parameters, never just an EQ or playback trick.
2. **No pitch knob on the valve.** The sphincter valve's frequency emerges from mass, stiffness, preload and pressure — the player controls the physical causes, not f0 directly.
3. **Real-time contract inherited from ElfChimera:** zero allocations on the audio thread, `chimera::math` only, states flushed in `flush_tiny()`, stable 16–96 kHz.
4. **Upstream credit and MIT parity:** ElfChimera / CHIMERA lineage stays credited; upstream CHIMERA PR #66's flatulence research may be ported (MIT) but must be re-verified in this repo, never assumed.

## Confirmed by Garth
- Nov 28, 2026: "Make a clone of this repo, and go in a totally different design. Research some air shaping algorithms. Make fart sounds using a wireframe butt model, and shaping the hole to change how the sounds come out."
- Nov 28, 2026: Repo name is **ButtChimera**; public repo already created by Garth at `Garthnesss/buttchimera` (stub README, created 2026-11-28 19:52 UTC).

## Scope boundaries
- v1 scope (proposed, pending Garth's pick): one butt, one gas system, a preset family (squeak, rumble, staccato, slow leak, clench, sputter) played from the wireframe + encoders, web surface first, plugin second.
- Out of scope for v1: duet butts, speech/text front ends (the language engines do not carry over).
