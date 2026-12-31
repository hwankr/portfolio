export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** p 가 a 에서 b 로 가는 동안 0 에서 1 */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** CSS cubic-bezier 와 같은 곡선 */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  if (!(x > 0)) return 0;
  if (x >= 1) return 1;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 22; i++) {
    t = (lo + hi) / 2;
    const u = 1 - t;
    if (3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t < x) lo = t; else hi = t;
  }
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
};
