/** Trace a lattice pylon of height h standing at (x, y), with its wires running off to x = a on the left and x = b on the right, as one path. */
export function pylon(x: number, y: number, h: number, a: number, b: number) {
  const n = (v: number) => v.toFixed(1), at = (t: number) => y - t * h;
  const half = (t: number) => h * (t < 0.58 ? 0.15 - t * 0.19 : 0.04 - (t - 0.58) * 0.07);   // half the tower's width at t of its height
  let d = "";
  for (const s of [-1, 1]) {
    d += `M${n(x + s * half(0))} ${n(y)}L${n(x + s * half(0.58))} ${n(at(0.58))}L${n(x + s * half(0.96))} ${n(at(0.96))}L${n(x)} ${n(at(1))}`;
    for (const [t, reach] of [[0.6, 0.2], [0.75, 0.25], [0.9, 0.18]]) {
      const tip = x + s * reach * h, ty = at(t) - 2, end = s < 0 ? a : b;
      d += `M${n(x + s * half(t))} ${n(at(t + 0.045))}L${n(tip)} ${n(ty)}L${n(x + s * half(t))} ${n(at(t))}M${n(tip)} ${n(ty)}v${n(h * 0.05)}Q${n((tip + end) / 2)} ${n(ty + h * 0.2)} ${n(end)} ${n(ty + h * 0.13)}`;
    }
  }
  const k = [0, 0.2, 0.36, 0.48, 0.58, 0.68, 0.78, 0.88];   // where the braces cross from one leg to the other
  for (let i = 1; i < k.length; i++) for (const s of [-1, 1]) d += `M${n(x + s * half(k[i - 1]))} ${n(at(k[i - 1]))}L${n(x - s * half(k[i]))} ${n(at(k[i]))}`;
  return d;
}
