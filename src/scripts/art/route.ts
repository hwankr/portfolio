import { easeInOut, easeOut, clamp, seg, smooth } from '../math';
import { curve, strokePart, type Point, type Surface } from './surface';

/** 캐치볼: 경기장에서 출발해 들를 곳을 잇는 후보 경로 셋 가운데 하나를 고른다 */
export function route(s: Surface, p: number) {
  const { g, w, h, c } = s;
  const top = s.big ? 62 : s.small ? 36 : 48, pad = s.big ? 56 : s.small ? 14 : 22, k = clamp(Math.min(w, h * 1.5) / 300, 0.75, 2.2), n = 14;
  const X = (t: number) => pad + t * (w - pad * 2), Y = (t: number) => top + 4 + t * (h - top - 16);

  // 바탕의 길
  g.save();
  g.globalAlpha = smooth(seg(p, 0, 0.2)); g.translate(w / 2, h / 2); g.rotate(-0.16); g.strokeStyle = c.dark ? 'rgba(255,255,255,.055)' : '#FFFFFF';
  const road = (width: number, x0: number, y0: number, x1: number, y1: number) => { g.lineWidth = width * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  [[-0.36, 9], [-0.05, 13], [0.3, 9], [0.56, 7]].forEach(([y, lw]) => road(lw, -w, y * h, w, y * h));
  [[-0.38, 8], [-0.12, 12], [0.14, 8], [0.4, 10]].forEach(([x, lw]) => road(lw, x * w, -h, x * w, h));
  g.restore();
  // 아래와 이름 뒤는 바탕으로 녹인다
  g.save();
  g.globalCompositeOperation = 'destination-out';
  let gr = g.createLinearGradient(0, h - 40, 0, h);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, h - 40, w, 40);
  gr = g.createLinearGradient(0, 0, 0, top);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w * 0.5, top);
  g.restore();
  s.tag(p, '캐치볼');

  const start: Point = [0.17, 0.5];
  const candidates: Point[][] = [
    [start, [0.34, 0.2], [0.62, 0.12], [0.9, 0.26]],
    [start, [0.36, 0.6], [0.62, 0.42], [0.9, 0.6]],
    [start, [0.3, 0.9], [0.6, 0.8], [0.88, 0.94]],
  ];
  const lines = candidates.map((r) => curve(r.map(([x, y]): Point => [X(x), Y(y)]), n));
  const stops = (Q: Point[], done: number, lead: number, draw: (at: Point, e: number) => void) => {
    for (let j = 1; j <= 3; j++) { const e = easeOut(seg(done, j / 3 - lead, j / 3)); if (e > 0) draw(Q[j * n], e); }
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  lines.forEach((Q, i) => {
    const d = easeInOut(seg(p, 0.14 + i * 0.06, 0.5 + i * 0.06));
    if (d <= 0) return;
    g.strokeStyle = c.dim; g.lineWidth = 3 * k; strokePart(g, Q, d);
    stops(Q, d, 0.06, (at, e) => s.dot(at, 4.2 * k * e, c.dim));
  });
  const chosen = easeInOut(seg(p, 0.52, 0.96));
  if (chosen > 0) {
    g.strokeStyle = c.blue; g.lineWidth = 4.4 * k; strokePart(g, lines[1], chosen);
    stops(lines[1], chosen, 0.08, (at, e) => { s.dot(at, 6.6 * k * e, c.blue); s.dot(at, 3.4 * k * e, '#FFFFFF'); });
  }
  const e0 = easeOut(seg(p, 0.04, 0.2));
  if (e0 > 0) {
    const at: Point = [X(start[0]), Y(start[1])];
    s.dot(at, 8.4 * k * e0, c.fg); s.dot(at, 3 * k * e0, c.dark ? '#1B1E24' : '#FFFFFF');
    g.globalAlpha = e0; s.text('경기장', at[0] + 2 * k, at[1] + 19 * k + 2, 10.5 + 2.6 * k, 640, c.fg, 'right'); g.globalAlpha = 1;
  }
}
