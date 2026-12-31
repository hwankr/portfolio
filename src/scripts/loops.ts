// 본문의 짧은 화면 녹화. GIF처럼 재생 바 없이, 보이는 동안만 소리 없이 반복한다. 누르면 멈추고 다시 누르면 이어진다.
// 움직임 줄이기를 켰거나 브라우저가 자동 재생을 막으면 직접 재생할 수 있게 재생 바를 남긴다.
import { reduced } from './motion';

/** root 안의 반복 영상을 맡는다. 돌려주는 함수로 멈추고 치운다 */
export function mountLoops(root: ParentNode): () => void {
  const videos = [...root.querySelectorAll<HTMLVideoElement>('video[data-loop]')];
  if (!videos.length || reduced()) return () => {};
  const off = new AbortController();
  const play = (v: HTMLVideoElement) => v.play().catch((e) => { if (e.name === 'NotAllowedError') v.controls = true; });
  const toggle = (v: HTMLVideoElement) => {
    if (v.controls) return; // 재생 바가 있으면 브라우저가 처리한다
    if (v.paused) { stopped.delete(v); play(v); } else { stopped.add(v); v.pause(); }
    v.closest('figure')?.toggleAttribute('data-paused', stopped.has(v));
  };
  const stopped = new Set<Element>();
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const v = target as HTMLVideoElement;
      if (isIntersecting) {
        if (!stopped.has(v)) play(v);
      } else {
        v.pause();
      }
    }
  }, { threshold: 0.4 });
  for (const v of videos) {
    v.muted = true; // 템플릿에서 복제하면 muted 속성만으로는 적용되지 않는 브라우저가 있다
    v.controls = false;
    v.tabIndex = 0;
    v.addEventListener('click', () => toggle(v), { signal: off.signal });
    v.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      toggle(v);
    }, { signal: off.signal });
    seen.observe(v);
  }
  return () => {
    seen.disconnect();
    off.abort();
    videos.forEach((v) => v.pause());
  };
}
