import { clamp, mix, seg, smooth, TAU } from '../math';
import { cssVar, getTheme } from '../theme';

type Point = [number, number];

export interface Palette { dark: boolean; fg: string; mut: string; dim: string; blue: string; blue1: string; blue2: string; top: string; side1: string; side2: string; shade: string }

export const readPalette = (): Palette => ({
  dark: getTheme() === 'black', fg: cssVar('--fg'), mut: cssVar('--mut'), dim: cssVar('--dim'),
  blue: cssVar('--art-blue'), blue1: cssVar('--art-blue-1'), blue2: cssVar('--art-blue-2'),
  top: cssVar('--art-top'), side1: cssVar('--art-side-1'), side2: cssVar('--art-side-2'), shade: cssVar('--art-shade'),
});

/** 두 색 사이. 빌드가 #ffffff 를 #fff 로 줄이므로 둘 다 읽는다 */
export function tone(a: string, b: string, t: number) {
  const hex = (c: string) => (c.length === 4 ? [1, 2, 3].map((i) => c[i] + c[i]) : [1, 3, 5].map((i) => c.slice(i, i + 2))).map((v) => parseInt(v, 16));
  const q = hex(b);
  return `rgb(${hex(a).map((v, i) => Math.round(mix(v, q[i], t))).join(',')})`;
}

/** 그림 한 장이 그려지는 캔버스와 자주 쓰는 그리기 */
export class Surface {
  constructor(readonly g: CanvasRenderingContext2D, readonly w: number, readonly h: number, readonly dpr: number, readonly c: Palette) {}
  get big() { return this.w > 520; }
  get small() { return this.w < 220; }

  text(s: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left') {
    const { g } = this;
    g.font = `${weight} ${size.toFixed(1)}px 'Pretendard Variable', Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif`;
    g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    g.fillText(s, x, y);
  }
  dot(p: Point, r: number, color: string) {
    const { g } = this;
    g.fillStyle = color; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill();
  }
  roundRect(x: number, y: number, w: number, h: number, r: number) {
    this.g.beginPath(); this.g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  }
  quad(a: Point, b: Point, c: Point, d: Point, color: string) {
    const { g } = this;
    g.fillStyle = color; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
  }
  /** 왼쪽 위에 만든 것의 이름. 돌려주는 값은 그림이 시작할 수 있는 y */
  tag(p: number, s: string) {
    const [x, y, size, gap] = this.big ? [32, 36, 18, 26] : this.small ? [16, 22, 13, 14] : [24, 30, 14, 18];
    this.g.globalAlpha = smooth(seg(p, 0, 0.12));
    this.text(s, x, y, size, 700, this.c.mut);
    this.g.globalAlpha = 1;
    return y + gap;
  }
}

/** 점들을 지나는 부드러운 곡선 (Catmull-Rom), 구간마다 n 개 */
export function curve(P: Point[], n: number): Point[] {
  const q: Point[] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      q.push([f(0), f(1)]);
    }
  }
  q.push(P[P.length - 1]);
  return q;
}

/** 곡선을 앞에서부터 f 만큼만 긋는다 */
export function strokePart(g: CanvasRenderingContext2D, Q: Point[], f: number) {
  const m = (Q.length - 1) * clamp(f, 0, 1), k = Math.floor(m);
  g.beginPath(); g.moveTo(...Q[0]);
  for (let i = 1; i <= k; i++) g.lineTo(...Q[i]);
  if (k < Q.length - 1) g.lineTo(mix(Q[k][0], Q[k + 1][0], m - k), mix(Q[k][1], Q[k + 1][1], m - k));
  g.stroke();
}
export type { Point };
