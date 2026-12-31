// 본문의 짧은 화면 녹화. 보이는 동안만 소리 없이 반복하고, 직접 멈추면 그대로 둔다.
import { reduced } from './motion';

/** root 안의 반복 영상을 맡는다. 돌려주는 함수로 멈추고 치운다 */
export function mountLoops(root: ParentNode): () => void {
  const videos = [...root.querySelectorAll<HTMLVideoElement>('video[data-loop]')];
  if (!videos.length || reduced()) return () => {};
  const visible = new Set<Element>();
  const stopped = new Set<Element>();
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const v = target as HTMLVideoElement;
      if (isIntersecting) {
        visible.add(v);
        if (!stopped.has(v)) v.play().catch(() => {}); // 자동 재생이 막히면 첫 화면과 재생 버튼이 남는다
      } else {
        visible.delete(v);
        v.pause();
      }
    }
  }, { threshold: 0.4 });
  for (const v of videos) {
    v.muted = true; // 템플릿에서 복제하면 muted 속성만으로는 적용되지 않는 브라우저가 있다
    v.addEventListener('pause', () => { if (visible.has(v)) stopped.add(v); });
    v.addEventListener('play', () => stopped.delete(v));
    seen.observe(v);
  }
  return () => {
    seen.disconnect();
    visible.clear();
    videos.forEach((v) => v.pause());
  };
}
