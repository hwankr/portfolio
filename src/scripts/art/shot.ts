import { easeOut, seg } from '../math';
import type { Surface } from './surface';

export interface Shot { src: string; tag: string; frames: number; cols: number; w: number; h: number; ms: number }

/** 실제 화면. 여러 장이면 한 번 재생하고 첫 장으로 돌아온다 */
export function shot(s: Surface, p: number, d: Shot, img: HTMLImageElement) {
  const { g, c } = s;
  const top = s.tag(p, d.tag), px = s.big ? 32 : s.small ? 12 : 20, ratio = d.w / d.h, ah = s.h - top - (s.big ? 20 : 10);
  const w = Math.min(s.w - px * 2, ah * ratio, 1100), h = w / ratio, shown = easeOut(seg(p, 0, d.frames > 1 ? 0.1 : 1));
  const x = (s.w - w) / 2, y = top + (ah - h) / 2 + (1 - shown) * 12, r = s.big ? 14 : s.small ? 6 : 9;
  const i = d.frames < 2 ? 0 : Math.floor(seg(p, 0.1, 1) * d.frames) % d.frames;
  g.globalAlpha = shown;
  g.save();
  g.shadowColor = c.dark ? 'rgba(0,0,0,.5)' : 'rgba(25,31,40,.16)'; g.shadowBlur = (s.big ? 30 : 16) * s.dpr; g.shadowOffsetY = (s.big ? 10 : 5) * s.dpr;
  s.roundRect(x, y, w, h, r); g.fillStyle = c.side1; g.fill();
  g.restore();
  if (img.complete && img.naturalWidth) {
    g.save(); s.roundRect(x, y, w, h, r); g.clip(); g.imageSmoothingQuality = 'high';
    g.drawImage(img, (i % d.cols) * d.w, Math.floor(i / d.cols) * d.h, d.w, d.h, x, y, w, h);
    g.restore();
  }
  g.strokeStyle = 'rgba(25,31,40,.1)'; g.lineWidth = 1; s.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, r); g.stroke();
  g.globalAlpha = 1;
}
