// 인트로가 도는 동안 상세에 쓰는 화면과 짧은 영상을 뒤에서 받아 둔다. 인트로는 다 받을 때까지 기다리지 않는다.
// 누를 때만 재생하는 큰 영상(data-loop 이 없는 것)은 받지 않는다.

/** 받아 둔 영상과 그 첫 화면. 원래 주소 -> 메모리 안의 주소 */
const ready = new Map<string, string>();

interface Connection { saveData?: boolean; effectiveType?: string }

export function preloadDetails() {
  const net = (navigator as Navigator & { connection?: Connection }).connection;
  if (net?.saveData || /2g|3g/.test(net?.effectiveType ?? '')) return; // 데이터 절약이나 느린 연결이면 열 때 받는다

  const images = new Set<string>(), media = new Set<string>();
  for (const { content } of document.querySelectorAll<HTMLTemplateElement>('template[data-detail]')) {
    content.querySelectorAll<HTMLElement>('[data-shot]').forEach((c) => images.add(JSON.parse(c.dataset.shot!).src));
    content.querySelectorAll('img').forEach((i) => images.add(i.getAttribute('src')!));
    content.querySelectorAll('video[data-loop]').forEach((v) => media.add(v.getAttribute('poster')!).add(v.getAttribute('src')!));
  }
  const queue = [...images, ...media];

  async function next(): Promise<void> {
    const url = queue.shift();
    if (!url) return;
    try {
      const res = await fetch(url, { priority: 'low' });
      const blob = await res.blob(); // 그림은 받아 두기만 하면 브라우저 캐시에서 나온다
      if (res.ok && media.has(url)) ready.set(url, URL.createObjectURL(blob));
    } catch { /* 못 받은 것은 상세를 열 때 다시 받는다 */ }
    return next();
  }
  const start = () => { next(); next(); };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}

/** 받아 둔 영상이 있으면 그것으로 바꿔 끼운다 */
export function usePreloaded(root: ParentNode) {
  for (const v of root.querySelectorAll('video[data-loop]'))
    for (const name of ['poster', 'src']) {
      const url = ready.get(v.getAttribute(name) ?? '');
      if (url) v.setAttribute(name, url);
    }
}
