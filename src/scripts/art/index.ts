// 상세 맨 위 그림. 열릴 때 한 번 움직이고 끝난 모습으로 멈춘다.
import { reduced } from '../motion';
import { lecture } from './lecture';
import { mindmap } from './mindmap';
import { route } from './route';
import { shot, type Shot } from './shot';
import { split } from './split';
import { readPalette, Surface } from './surface';

const DRAWN = { route: { draw: route, ms: 3000 }, mindmap: { draw: mindmap, ms: 3400 }, split: { draw: split, ms: 2400 } };

/** root 안의 그림을 재생한다. 돌려주는 함수로 멈추고 치운다 */
export function mountArt(root: ParentNode): () => void {
  const el = root.querySelector<HTMLElement>('[data-art]');
  if (!el) return () => {};
  let p = reduced() ? 1 : 0, ms = 5200, raf = 0, last = 0;
  let render: (p: number) => void;
  const redraw = () => { if (!raf) raf = requestAnimationFrame(tick); };

  if (el instanceof HTMLCanvasElement) {
    let draw: (s: Surface, p: number) => void;
    if (el.dataset.shot) {
      const d: Shot = JSON.parse(el.dataset.shot);
      const img = new Image();
      img.onload = redraw;
      img.src = d.src;
      ms = d.ms;
      draw = (s, q) => shot(s, q, d, img);
    } else {
      const kind = DRAWN[el.dataset.art as keyof typeof DRAWN];
      ms = kind.ms;
      draw = kind.draw;
    }
    render = (q) => {
      const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), g = el.getContext('2d');
      if (!g || !w) return;
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); // 크기를 다시 넣으면 지워진다
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(new Surface(g, w, h, dpr, readPalette()), q);
    };
  } else render = lecture(el);

  function tick(now: number) {
    raf = 0;
    if (last && p < 1) p = Math.min(1, p + Math.min(50, now - last) / ms);
    last = now;
    render(p);
    if (p < 1) redraw();
  }

  const size = new ResizeObserver(redraw);
  size.observe(el);
  document.addEventListener('themechange', redraw);
  document.fonts.addEventListener('loadingdone', redraw); // 캔버스 글자는 글꼴이 늦게 오면 다시 그려야 한다
  redraw();
  return () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    document.removeEventListener('themechange', redraw);
    document.fonts.removeEventListener('loadingdone', redraw);
  };
}
