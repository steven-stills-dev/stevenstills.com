import { useRef, type RefObject } from "react";
import { useLoop } from "../../components/fishman/useLoop";
import { still } from "../../components/squad/Parts";
import { OWN } from "./drawn";
import type { Shape } from "./rig";

type G = CanvasRenderingContext2D;
export interface Scene { tall: (w: number) => number; /** `pace` falls to 0 when the reader has left the picture alone, for whatever would otherwise go on for ever. */ step: (ms: number, pace: number) => void; paint: (g: G, w: number, h: number) => void }

/** Draw a tiger standing at x, y at a scale. */
export function put(g: G, shapes: Shape[], x: number, y: number, scale: number, ink = OWN.line) {
  g.save(); g.translate(x, y); g.scale(scale, scale); g.lineJoin = g.lineCap = "round"; g.strokeStyle = ink;
  // many shapes are cut by the same outline, so each path is only read once
  const read = new Map<string, Path2D>(), path = (d: string) => { let p = read.get(d); if (!p) read.set(d, (p = new Path2D(d))); return p; };
  for (const s of shapes) {
    const d = path(s.d);
    if (s.clip || s.off) { g.save(); s.clip?.forEach((c) => g.clip(path(c))); if (s.off) g.translate(...s.off); }
    if (s.fill) { g.fillStyle = s.fill; g.fill(d); }
    if (s.line) { g.lineWidth = s.line; g.stroke(d); }
    if (s.clip || s.off) g.restore();
  }
  g.restore();
}
/** The floor, and the shadow of someone standing on it who may be off it. */
export function floor(g: G, w: number, y: number) { g.strokeStyle = OWN.line; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
export function shade(g: G, x: number, y: number, wide: number, up: number) { const k = Math.max(0.35, 1 - up / 130); g.fillStyle = `rgba(29,36,33,${0.16 * k})`; g.beginPath(); g.ellipse(x, y, wide * k, wide * 0.075 * k, 0, 0, Math.PI * 2); g.fill(); }

/** A canvas that runs a scene while it's on the screen. With reduced motion it's only drawn when `redraw` is called. */
export function useScene(box: RefObject<HTMLDivElement>, canvas: RefObject<HTMLCanvasElement>, make: () => Scene) {
  const redraw = useRef(() => {});
  useLoop(box, () => {
    const c = canvas.current!, g = c.getContext("2d")!, scene = make(), calm = still(); let w = 0, h = 0;
    const paint = () => { g.clearRect(0, 0, w, h); scene.paint(g, w, h); };
    redraw.current = paint;
    return {
      fit: (wide) => { const dpr = Math.min(2, devicePixelRatio || 1); w = wide; h = scene.tall(w); c.width = w * dpr; c.height = h * dpr; c.style.height = `${h}px`; g.setTransform(dpr, 0, 0, dpr, 0, 0); paint(); },
      frame: (ms, pace) => { if (calm) return; scene.step(ms, pace); paint(); },
    };
  });
  return redraw;
}
