// 게이지를 이루는 알갱이. 각자 자기 자리(링 위의 각도)와 내려앉는 시각을 갖는다.
// 난수 씨앗이 고정이라 언제 재생해도 같은 모양이 나온다.
import { clamp } from './math';

const SIZE = 520;
const COUNT = 2600;

/** 빠르게 시작해서 한 번 머뭇거리고 끝까지 가는 진행률 */
export function loadCurve(x: number) {
  const c = clamp(x, 0, 1);
  const a = 1 - Math.pow(1 - c, 2.2);
  const stall = 0.085 * Math.sin(Math.min(1, c / 0.86) * Math.PI * 2);
  return clamp(a * 0.82 + c * 0.18 - stall * (1 - c), 0, 1);
}

interface Grain { th: number; off: number; t0: number; fly: number; r0: number; a0: number; size: number; alpha: number; twinkle: number }

function setup(start: number, length: number): Grain[] {
  const end = start + length;
  const M = 240;
  const tab: number[] = [];
  let mx = 0;
  for (let i = 0; i <= M; i++) { mx = Math.max(mx, loadCurve(i / M)); tab[i] = mx; }
  // 진행률이 u 가 되는 시각
  const timeAt = (u: number) => {
    let lo = 0, hi = M;
    while (lo < hi) { const m = (lo + hi) >> 1; if (tab[m] >= u) hi = m; else lo = m + 1; }
    const a = lo > 0 ? tab[lo - 1] : 0, b = tab[lo];
    const f = b > a ? (u - a) / (b - a) : 1;
    return start + (Math.max(0, lo - 1 + f) / M) * length;
  };
  let seed = 20010506;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.87;
  return Array.from({ length: COUNT }, () => {
    const u = rnd();
    const front = timeAt(u);
    const lag = -Math.log(1 - rnd() * 0.985) * 0.2; // 선이 지나간 자리에 조금씩 늦게 더 얹힌다
    const t1 = Math.min(front + lag, end + 0.02 + rnd() * 0.1);
    const q = clamp((t1 - front) / 0.7, 0, 1);
    const stray = rnd() < 0.07;
    const side = rnd() < 0.5 ? -1 : 1;
    const off = stray ? side * (4 + rnd() * 7) : side * (0.15 + q * 3.1) + gauss() * 0.45;
    const t0 = Math.max(0.12, t1 - (0.5 + rnd() * 0.45));
    return {
      th: -Math.PI / 2 + u * Math.PI * 2, off, t0, fly: Math.max(0.2, t1 - t0),
      r0: rnd() < 0.72 ? 16 + rnd() * 78 : -(6 + rnd() * 16), a0: 0.16 + rnd() * 0.5,
      size: stray ? 0.4 + rnd() * 0.4 : 0.45 + Math.pow(rnd(), 2.2) * 0.95,
      alpha: stray ? 0.18 + rnd() * 0.3 : 0.42 + rnd() * 0.58, twinkle: 0.8 + rnd() * 2.4,
    };
  });
}

/** 시각 t 의 알갱이를 그리는 함수를 만든다. leave: 링이 물러나기 시작하는 시각 */
export function makeGrains(canvas: HTMLCanvasElement, start: number, length: number, leave: number) {
  const ctx = canvas.getContext('2d');
  const grains = setup(start, length);
  let clear = false;
  return (t: number, ink: string) => {
    if (!ctx) return;
    const dpr = clamp(devicePixelRatio || 1, 1, 2), px = Math.round(SIZE * dpr);
    if (canvas.width !== px) { canvas.width = canvas.height = px; clear = false; }
    const out = clamp((t - leave) / 0.6, 0, 1);
    if (out >= 1 && clear) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    clear = out >= 1;
    if (clear) return;
    ctx.fillStyle = ink;
    grains.forEach((g, i) => {
      if (t < g.t0) return;
      const k = Math.min(1, (t - g.t0) / g.fly), e = 1 - Math.pow(1 - k, 3);
      const r = 100 + g.off + g.r0 * (1 - e), th = g.th - g.a0 * (1 - e);
      let a = g.alpha;
      if (k < 1) a *= Math.min(1, k / 0.25) * (0.5 + 0.5 * e);
      else a *= (1 + 0.7 * Math.max(0, 1 - (t - g.t0 - g.fly) / 0.28)) * (0.88 + 0.12 * Math.sin(t * g.twinkle + i));
      a *= 1 - out;
      if (a < 0.02) return;
      const x = SIZE / 2 + Math.cos(th) * r, y = SIZE / 2 + Math.sin(th) * r, s = g.size;
      ctx.globalAlpha = Math.min(1, a);
      if (s < 0.62) ctx.fillRect(x - s, y - s, s * 2, s * 2);
      else { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
    });
    ctx.globalAlpha = 1;
  };
}
