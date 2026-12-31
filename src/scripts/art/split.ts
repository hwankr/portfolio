import { clamp, easeInOut, easeOut, seg, smooth } from '../math';
import { tone, type Point, type Surface } from './surface';

/** 핀바스켓: 목돈 일부는 예금에 통째로 두고, 나머지는 적금으로 나눠 넣는다 */
export function split(s: Surface, p: number) {
  const { g, w, h, c } = s;
  const top = s.tag(p, '핀바스켓'), W = 46, D = 12, Z = 7.5, n = 6, deposit = 0.42 * 36;

  // 등각 투영. 상자가 그림 안에 꽉 차도록 배율과 자리를 구한다
  const ah0 = h - top * 0.5 - 22, pad = Math.min(w, ah0) * 0.13;
  const ct = Math.cos(0.52), st = Math.sin(0.52), sp = Math.sin(0.5), cp = Math.cos(0.5);
  const base = (x: number, y: number, z: number): Point => { const u = x - W / 2, v = y - D / 2; return [u * ct - v * st, (u * st + v * ct) * sp - z * cp]; };
  const corners = [0, W].flatMap((x) => [0, D].flatMap((y) => [0, Z].map((z) => base(x, y, z))));
  const xs = corners.map((q) => q[0]), ys = corners.map((q) => q[1]);
  const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  const aw = w - pad * 2, ah = ah0 - pad * 1.5, k = Math.min(aw / (r - l), ah / (b - t));
  const T = (x: number, y: number, z: number): Point => { const q = base(x, y, z); return [w / 2 + k * (q[0] - (l + r) / 2), pad + ah / 2 + k * (q[1] - (t + b) / 2)]; };

  const z = Z * easeOut(seg(p, 0, 0.28)), cut = easeInOut(seg(p, 0.3, 0.56)), slide = seg(p, 0.54, 0.92), piece = (36 - deposit) / n;
  const boxes = [{ x0: 0, x1: deposit, saving: false }];
  let x = deposit + 4.4 * cut;
  for (let j = 0; j < n; j++) { boxes.push({ x0: x, x1: x + piece, saving: true }); x += piece + 0.95 * easeInOut(clamp(slide * 1.7 - j * 0.12, 0, 1)); }
  const end = boxes[n].x1, off = (W - end) / 2;

  g.save(); g.translate(0, top * 0.5);
  boxes.forEach((q) => {
    const x0 = off + q.x0, x1 = off + q.x1, f = 0.48 * z;
    s.quad(T(x0, D, 0), T(x1, D, 0), T(x1 + f, D + f * 0.5, 0), T(x0 + f, D + f * 0.5, 0), c.shade);
    s.quad(T(x1, 0, 0), T(x1 + f, f * 0.5, 0), T(x1 + f, D + f * 0.5, 0), T(x1, D, 0), c.shade);
  });
  boxes.forEach((q) => {
    const x0 = off + q.x0, x1 = off + q.x1, m = q.saving ? cut : 0;
    if (z > 0.02) {
      s.quad(T(x0, D, 0), T(x1, D, 0), T(x1, D, z), T(x0, D, z), tone(c.side1, c.blue1, m));
      s.quad(T(x1, 0, 0), T(x1, D, 0), T(x1, D, z), T(x1, 0, z), tone(c.side2, c.blue2, m));
    }
    s.quad(T(x0, 0, z), T(x1, 0, z), T(x1, D, z), T(x0, D, z), tone(c.top, c.blue, m));
  });
  const label = smooth(seg(p, 0.72, 0.96));
  if (label > 0) {
    const fs = s.big ? 17 : s.small ? 11.5 : 13.5, a = T(off + deposit / 2, D, 0), d = T(off + (boxes[1].x0 + end) / 2, D, 0);
    g.globalAlpha = label;
    s.text('예금', a[0], a[1] + fs * 1.5, fs, 660, c.mut, 'center');
    s.text('적금', d[0], d[1] + fs * 1.5, fs, 660, c.blue, 'center');
    g.globalAlpha = 1;
  }
  g.restore();
}
