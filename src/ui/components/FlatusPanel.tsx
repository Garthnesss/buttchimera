import { useState } from "react";
import { useStore } from "../store.ts";
import { creatureById } from "../../wasm/engine.ts";
import type { CreatureDef } from "../../wasm/types.ts";
import { useLiveCreature } from "../creatureLive.ts";
import { Keys, MidiButton } from "./Keys.tsx";
import { ActionBar, PrimaryButton } from "./ActionBar.tsx";
import { engine } from "../../audio/AudioEngine.ts";
import { Menu } from "./Controls.tsx";
import { Screen } from "./Screen.tsx";
import { EncoderPages, type EncoderPage } from "./Encoder.tsx";
import { Spectrogram } from "./Spectrogram.tsx";

/**
 * The plugin's Flatus page (the right column; the wireframe butt itself is ButtView, on the
 * stage): the creature's calls, its physical controls as encoders, and the keys. Everything
 * here talks to the creature that lives in Rust beside the voice: the encoders and the butt's
 * drags move host parameters (`FLATUS_PARAMS`), the pads send call commands through the
 * bridge, and the telemetry comes back on the poll.
 */

function CallActions({ def }: { def: CreatureDef }) {
  const playCall = useStore((s) => s.playCall);
  const sounding = useLiveCreature(def.id)?.call ?? null;
  const [last, setLast] = useState<string | null>(null);
  const press = (id: string) => {
    if (sounding === id) return engine.stopCall();
    setLast(id);
    playCall(id);
  };
  const again = sounding ?? (def.calls.find((c) => c.id === last) ?? def.calls[0])?.id;
  return (
    <ActionBar label="Calls" onSpace={() => again && press(again)}>
      {def.calls.map((c) => (
        <PrimaryButton key={c.id} className="act-call" label={c.name} playing={sounding === c.id} pressed={last === c.id} title={c.hint} onClick={() => press(c.id)} />
      ))}
    </ActionBar>
  );
}

/** What the keys play: one of the calls, the held voice shaped by the controls, or pitched
 * notes (the key tunes the body size; the pitch is the airway's own resonance). */
function KeysMode({ def }: { def: CreatureDef }) {
  const flatusCall = useStore((s) => s.flatusCall);
  const setFlatusCall = useStore((s) => s.setFlatusCall);
  const held = def.calls.length;
  return (
    <Menu
      label="What the keys play"
      value={String(flatusCall)}
      options={[
        ...def.calls.map((c, i) => ({ value: String(i), label: c.name })),
        { value: String(held), label: "Held voice" },
        { value: String(held + 1), label: "Pitched" },
      ]}
      onChange={(v) => setFlatusCall(Number(v))}
    />
  );
}

/** The pitched mode's honest label, shown above the keys while it is selected. */
function PitchedNote({ def }: { def: CreatureDef }) {
  const flatusCall = useStore((s) => s.flatusCall);
  if (flatusCall !== def.calls.length + 1) return null;
  return (
    <p className="cparams-role pitched-note">
      Pitched range: A2–G♯3 (MIDI 45–56). Each key resizes the body so the valve sounds that
      note — notes scoop up into pitch, and a step down to a bigger body re-fills the pocket
      first. Keys outside the range sound its nearest end. Gas is yours (80–300 mL speaks
      best); size, push and sphincter tone are played by the keys.
    </p>
  );
}

function fmt(v: number, p: CreatureDef["params"][number]): { value: string; unit: string } {
  const digits = p.digits ?? (p.max - p.min <= 2 ? 2 : v < 100 && p.log ? 1 : 0);
  return { value: v.toFixed(digits), unit: p.unit ?? "" };
}

function Params({ def }: { def: CreatureDef }) {
  const cparams = useStore((s) => s.cparams[def.id]);
  const setCParam = useStore((s) => s.setCParam);
  const live = useLiveCreature(def.id);
  // while a call plays, the encoders follow its automation; afterwards they return to yours
  const calling = !!live?.call;
  const pages: EncoderPage[] = [];
  for (let i = 0; i < def.params.length; i += 4) {
    pages.push({
      name: String(pages.length + 1),
      encoders: def.params.slice(i, i + 4).map((p) => {
        const mine = cparams?.[p.key] ?? p.default;
        return { label: p.label, value: calling ? (live!.params[p.key] ?? mine) : mine, min: p.min, max: p.max, log: p.log, onChange: (v: number) => setCParam(p.key, v), format: (v: number) => fmt(v, p) };
      }),
    });
  }
  return (
    <>
      {def.role && <p className="cparams-role">{def.role}</p>}
      <EncoderPages key={def.id} label={`${def.name} controls`} pages={pages} />
    </>
  );
}

/** Flatus's right column: the calls, the waterfall, the controls, the keys. */
export function FlatusRight() {
  const def = creatureById("flatulence");
  if (!def) return <div className="right right-flatus" />;
  return (
    <div className="right right-flatus">
      <CallActions def={def} />
      <Screen watch className="s-wf" title="Spectrogram">
        <Spectrogram />
      </Screen>
      <Screen className="s-cparams" title="Controls">
        <Params def={def} />
      </Screen>
      <Screen className="s-keys s-keys-compact" title="Keys" tools={<><KeysMode def={def} /><MidiButton /></>}>
        <PitchedNote def={def} />
        <Keys />
      </Screen>
    </div>
  );
}
