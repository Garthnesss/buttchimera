import { useRef } from "react";
import { usePhosphor } from "../usePhosphor.ts";
import { useStore } from "../store.ts";
import { creatureById } from "../../wasm/engine.ts";
import { liveTelemetry, previewTelemetry, useLiveCreature } from "../creatureLive.ts";
import { TEXT, V, SLOTS } from "../colors.ts";
import { beamPts, dot, label, ring, seg, type Pt } from "../render/vector.ts";
import { engine } from "../../audio/AudioEngine.ts";

type P = [number, number];

/**
 * ButtChimera's stage: a wireframe butt in the app's vector-display language — two cheek
 * outlines, the cleft, and the hole — deformed by the flatulence engine's live telemetry.
 *
 * Telemetry → geometry:
 *  - cheek spread param (or the call's automation of it) sets how far the cheeks part;
 *  - pocket pressure (source "pressure", cmH₂O) inflates the cheeks and warms their colour;
 *  - the sphincter's gap (source "gap", cm, drawn ×12 like upstream's anorectum plate)
 *    opens the hole, and the cheeks' own valve state (source "cheeks") widens the cleft;
 *  - hole_shape morphs the hole between a wide slit (−1) and a puckered ring (+1), with
 *    pucker ticks appearing as it rounds; eas (tone) draws the hole's inner ring tighter.
 *
 * Drag → params (the existing creature plumbing, store.setCParam):
 *  - drag a cheek sideways → "spread"; drag the hole sideways → "hole_shape";
 *    drag the hole up/down → "eas" (clench/loosen). While a call plays the encoders and
 *    this view follow its automation, and drags write the performer's own values back.
 */
export function ButtView() {
  const xform = useRef({ sc: 20, ox: 0, oy: 0 });
  const drag = useRef<{ mode: "cheek" | "hole"; x: number; y: number; spread: number; shape: number; eas: number } | null>(null);
  const flowPhase = useRef(0);
  const def = creatureById("flatulence");
  const sounding = useLiveCreature("flatulence")?.call ?? null;
  const playCall = useStore((s) => s.playCall);
  const setCParam = useStore((s) => s.setCParam);

  const ref = usePhosphor(({ ctx, w, h, dt }) => {
    const st = useStore.getState();
    const d = creatureById("flatulence");
    if (!d) return;
    const live = liveTelemetry(d.id);
    const tele = live ?? previewTelemetry(d, st.cparams[d.id]);
    const src = (k: string, fb = 0) => tele.source?.[k] ?? fb;
    const param = (key: string, fb: number) => (live ? (live.params[key] ?? st.cparams[d.id]?.[key] ?? fb) : (st.cparams[d.id]?.[key] ?? fb));

    const spread = Math.max(0, Math.min(1, param("spread", 0.2)));
    const shape = Math.max(-1, Math.min(1, param("hole_shape", 0)));
    const eas = Math.max(0, Math.min(250, param("eas", 20)));
    const pressure = src("pressure", 0);
    const gas = src("gas", param("gas", 100));
    const gapCm = Math.max(0, src("gap", 0));
    const cheekOpen = Math.max(0, Math.min(1, src("cheeks", 0)));
    const flow = src("flow", 0);

    // view: x −10..10, y −8.5..8.5 (drawing units ≈ cm)
    const sc = Math.min(w / 21, h / 17.5);
    const ox = w / 2, oy = h / 2;
    xform.current = { sc, ox, oy };
    const S = ([x, y]: P): Pt => [ox + x * sc, oy - y * sc];

    const inflate = 1 + Math.min(0.1, Math.max(0, pressure) / 600);
    const cheekRx = 3.7 * inflate, cheekRy = 4.9 * inflate;
    const halfGap = 0.5 + spread * 2.4 + cheekOpen * 0.5;
    const cheekCx = halfGap + cheekRx * 0.88;
    const cheek = (side: 1 | -1): Pt[] => {
      const pts: Pt[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        pts.push(S([side * cheekCx + Math.cos(a) * cheekRx, Math.sin(a) * cheekRy - 0.3]));
      }
      return pts;
    };
    const tension = Math.max(0, Math.min(1, pressure / 60));
    beamPts(ctx, cheek(-1), V.blue, 1.7, { hot: true, close: true });
    beamPts(ctx, cheek(1), V.blue, 1.7, { hot: true, close: true });
    // inner cheek shading arcs
    for (const side of [-1, 1] as const) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = -Math.PI / 2 + (i / 24) * Math.PI;
        pts.push(S([side * cheekCx - side * Math.sin(a) * cheekRx * 0.72, Math.cos(a) * cheekRy * 0.78 - 0.3]));
      }
      beamPts(ctx, pts, tension > 0.4 ? V.amber : V.blueDim, 1, { alpha: 0.55 + 0.45 * tension });
    }

    // the cleft: two lines from the top of the crack down to the hole, parting with the cheeks
    const cleftTop = 3.6, holeY = -1.1;
    for (const side of [-1, 1] as const) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const x = side * (halfGap * (1 - u * 0.55) + cheekOpen * 0.3 * Math.sin(u * Math.PI));
        pts.push(S([x, cleftTop + (holeY - cleftTop) * u]));
      }
      beamPts(ctx, pts, V.blueMid, 1.2, {});
    }

    // the hole: an ellipse morphing slit ↔ puckered ring, opened by the live sphincter gap (×12)
    const gapDraw = Math.min(0.85, gapCm * 12 * 0.14);
    const rx = (shape < 0 ? 1.05 + 0.6 * -shape : 1.05 - 0.5 * shape) + gapDraw * 0.6;
    const ry = (shape < 0 ? 0.34 - 0.16 * -shape : 0.34 + 0.24 * shape) + gapDraw;
    const hole: Pt[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      hole.push(S([Math.cos(a) * rx, holeY + Math.sin(a) * ry]));
    }
    beamPts(ctx, hole, SLOTS[1], 1.8, { hot: true, close: true });
    // tone ring: the sphincter's preload drawn as a tighter inner ellipse
    const tight = 1 - Math.min(0.45, eas / 250);
    const inner: Pt[] = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      inner.push(S([Math.cos(a) * rx * 0.62 * tight, holeY + Math.sin(a) * ry * 0.62 * tight]));
    }
    beamPts(ctx, inner, V.blueDim, 1, { close: true, alpha: 0.8 });
    // pucker ticks as the hole rounds
    if (shape > 0.15) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.3;
        const [x0, y0] = S([Math.cos(a) * rx * 1.05, holeY + Math.sin(a) * ry * 1.05]);
        const [x1, y1] = S([Math.cos(a) * rx * (1.05 + 0.3 * shape), holeY + Math.sin(a) * ry * (1.05 + 0.3 * shape)]);
        seg(ctx, x0, y0, x1, y1, SLOTS[1], 1, { alpha: 0.75 });
      }
    }
    const [hx, hy] = S([0, holeY]);
    ring(ctx, hx, hy, 3 + Math.min(6, gapCm * 12), SLOTS[1], 1.2, { hot: true });
    dot(ctx, hx, hy, 1.8, SLOTS[1]);

    // gas leaving: dots streaming down from the hole while the valve flows
    flowPhase.current = (flowPhase.current + dt * (0.4 + Math.min(2, Math.abs(flow) * 0.02))) % 1;
    if (live && Math.abs(flow) > 0.5) {
      for (let j = 0; j < 4; j++) {
        const u = (flowPhase.current + j / 4) % 1;
        const [px, py] = S([(j - 1.5) * 0.22 * (1 + u), holeY - 0.4 - u * 3.4]);
        dot(ctx, px, py, 1.6, SLOTS[2], (1 - u) * 0.8);
      }
    }

    // titles and readouts, in CreatureView's language
    label(ctx, "BUTTCHIMERA", 16, 34, { size: 24, color: TEXT.primary, ls: 0.18 });
    label(ctx, "FLATUS ANI · THE OTHER AIRWAY", 18, 54, { size: 11, color: TEXT.secondary, ls: 0.16 });
    const state = live ? (live.call ? (d.calls.find((c) => c.id === live.call)?.name ?? live.call) : live.gate > 0.05 ? "Sustaining" : "At rest") : "Not started";
    label(ctx, state.toUpperCase(), w - 16, 30, { size: 13, color: V.amber, align: "right", ls: 0.16 });
    label(ctx, `PRESSURE ${pressure.toFixed(0)} CMH2O`, w - 16, 50, { size: 11, color: V.amber, align: "right", ls: 0.12 });
    label(ctx, `GAS ${gas.toFixed(0)} ML · GAP ${(gapCm * 10).toFixed(1)} MM (DRAWN ×12)`, 16, h - 14, { size: 11, color: TEXT.secondary, ls: 0.12 });
    label(ctx, "DRAG CHEEKS ↔ SPREAD · DRAG HOLE ↔ SHAPE · DRAG HOLE ↕ CLENCH", w - 16, h - 14, { size: 11, color: TEXT.secondary, align: "right", ls: 0.12 });
  });

  if (!def) return null;
  const toDraw = (e: React.PointerEvent) => {
    const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const { sc, ox, oy } = xform.current;
    return { x: (e.clientX - r.left - ox) / sc, y: -(e.clientY - r.top - oy) / sc, px: e.clientX, py: e.clientY };
  };
  const onDown = (e: React.PointerEvent) => {
    const p = toDraw(e);
    const st = useStore.getState();
    const cp = st.cparams["flatulence"] ?? {};
    const hole = Math.abs(p.x) < 2.4 && Math.abs(p.y + 1.1) < 1.6;
    drag.current = { mode: hole ? "hole" : "cheek", x: p.px, y: p.py, spread: cp["spread"] ?? 0.2, shape: cp["hole_shape"] ?? 0, eas: cp["eas"] ?? 20 };
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const dr = drag.current;
    if (!dr) return;
    const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (dr.mode === "cheek") setCParam("spread", Math.max(0, Math.min(1, dr.spread + dx / 260)));
    else {
      setCParam("hole_shape", Math.max(-1, Math.min(1, dr.shape + dx / 160)));
      setCParam("eas", Math.max(0, Math.min(250, dr.eas + dy / 2.2)));
    }
  };
  const onUp = () => { drag.current = null; };

  return (
    <>
      <canvas ref={ref} className="creature-canvas" role="img" aria-label="Wireframe butt: cheeks, cleft and hole, deformed by the flatulence engine's live telemetry. Drag the cheeks or the hole to shape the sound."
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} style={{ touchAction: "none", cursor: "grab" }} />
      <div className="butt-calls" data-layout="overlay">
        {def.calls.map((c) => (
          <button key={c.id} className={`butt-call${sounding === c.id ? " on" : ""}`} title={c.hint}
            onClick={() => (sounding === c.id ? engine.stopCall() : playCall(c.id))}>
            {c.name}
          </button>
        ))}
      </div>
    </>
  );
}
