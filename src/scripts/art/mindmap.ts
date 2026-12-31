import { easeInOut, easeOut, mix, seg } from '../math';
import type { Point, Surface } from './surface';

/** 해양나침반: 답한 것이 가운데 점이 되고, 교육 · 진로 · 체험 · 영상으로 가지가 뻗는다 */
export function mindmap(s: Surface, p: number) {
  const { g, w, h, c } = s;
  const top = s.tag(p, '해양나침반'), pad = s.big ? 40 : 12, U = Math.min((w - pad * 2) / 1.56, h - top - 10, 330), cx = w / 2, cy = top + (h - top - 6) / 2;
  const at = ([x, y]: Point): Point => [cx + x * U, cy + y * U];
  const main: [string, Point][] = [['교육', [-0.37, -0.19]], ['진로', [0.37, -0.21]], ['체험', [-0.35, 0.23]], ['영상', [0.38, 0.2]]];
  const leaves: [number, Point][] = [[0, [-0.63, -0.37]], [0, [-0.43, -0.43]], [0, [-0.68, -0.11]], [1, [0.62, -0.4]], [1, [0.41, -0.44]], [1, [0.7, -0.14]], [2, [-0.61, 0.4]], [2, [-0.68, 0.13]], [2, [-0.4, 0.45]], [3, [0.65, 0.38]], [3, [0.71, 0.1]], [3, [0.43, 0.44]]];
  const centre = at([0, 0]), lw = Math.max(1.4, U * 0.011), fs = Math.max(U < 120 ? 8 : 10.5, U * 0.074);
  const link = (a: Point, b: Point, e: number, color: string) => {
    if (e <= 0) return;
    g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); g.moveTo(...a); g.lineTo(mix(a[0], b[0], e), mix(a[1], b[1], e)); g.stroke();
  };
  g.lineCap = 'round';
  leaves.forEach(([i, q], j) => link(at(main[i][1]), at(q), easeInOut(seg(p, 0.4 + j * 0.036, 0.56 + j * 0.036)), c.dim));
  // 교육과 진로의 두 잎이 이어진다
  const joined = easeInOut(seg(p, 0.84, 1));
  if (joined > 0) { g.save(); g.setLineDash([lw * 2.2, lw * 2.6]); link(at(leaves[1][1]), at(leaves[4][1]), joined, c.blue); g.restore(); }
  main.forEach(([, q], i) => link(centre, at(q), easeInOut(seg(p, 0.1 + i * 0.07, 0.28 + i * 0.07)), c.dim));
  leaves.forEach(([, q], j) => {
    const e = easeOut(seg(p, 0.5 + j * 0.036, 0.62 + j * 0.036));
    if (e > 0) s.dot(at(q), U * 0.038 * e, (j === 1 || j === 4) && joined > 0.5 ? c.blue : c.dim);
  });
  main.forEach(([label, q], i) => {
    const e = easeOut(seg(p, 0.2 + i * 0.07, 0.36 + i * 0.07));
    if (e <= 0) return;
    const [x, y] = at(q), k = mix(0.6, 1, e), bw = fs * 3.3 * k, bh = fs * 2.05 * k;
    g.globalAlpha = Math.min(1, e * 1.5);
    g.save(); g.shadowColor = 'rgba(25,31,40,.1)'; g.shadowBlur = 6 * s.dpr; g.shadowOffsetY = 2 * s.dpr; g.fillStyle = c.top;
    s.roundRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2); g.fill(); g.restore();
    s.text(label, x, y + fs * 0.04, fs * k, 660, '#191F28', 'center');
    g.globalAlpha = 1;
  });
  const e0 = easeOut(seg(p, 0, 0.16));
  if (e0 > 0) { s.dot(centre, U * 0.115 * e0, c.blue); s.text('나', centre[0], centre[1] + U * 0.006, U * 0.1 * e0, 720, '#FFFFFF', 'center'); }
}
