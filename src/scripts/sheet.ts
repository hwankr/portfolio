// 목록의 줄을 누르면 상세 창이 열리고 주소도 그 항목의 것으로 바뀐다.
// 뒤로 가기는 창을 닫고, 그 주소로 바로 들어오면 단독 페이지([slug].astro)가 나온다.
import { mountArt } from './art';
import { mountLoops } from './loops';
import { reduced } from './motion';
import { usePreloaded } from './preload';

export function initSheet() {
  const sheet = document.querySelector<HTMLDialogElement>('[data-sheet]')!;
  const body = sheet.querySelector<HTMLElement>('[data-sheet-body]')!;
  const details = [...document.querySelectorAll<HTMLTemplateElement>('template[data-detail]')];
  const order = details.map((t) => t.dataset.detail!);
  const homeTitle = document.title;
  let current = -1;
  let closing = false;
  let stopMedia = () => {};

  function mountMedia() {
    const stops = [mountArt(body), mountLoops(body)];
    return () => stops.forEach((stop) => stop());
  }
  const urlOf = (i: number) => `/${order[i]}/`;

  function fill(i: number) {
    stopMedia();
    const t = details[i];
    const content = t.content.cloneNode(true) as DocumentFragment;
    usePreloaded(content);
    body.replaceChildren(content);
    sheet.toggleAttribute('data-short', t.dataset.short !== undefined);
    sheet.setAttribute('aria-label', t.dataset.title!);
    document.title = `${t.dataset.title} | ${homeTitle}`;
    current = i;
  }

  /** 누른 줄이 창으로 커지는 두 장면. 줄이 화면 밖이면 없음 */
  function growFrames(): Keyframe[] | null {
    const row = document.querySelector(`[data-row="${order[current]}"]`);
    const a = row?.getBoundingClientRect();
    if (!a || !a.width || a.bottom <= 0 || a.top >= innerHeight) return null;
    const b = sheet.getBoundingClientRect();
    const s = a.width / b.width;
    const cut = Math.max(0, b.height - a.height / s);
    return [
      { transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})`, clipPath: `inset(0 0 ${cut}px 0 round ${26 / s}px)` },
      { transformOrigin: '0 0', transform: 'none', clipPath: 'inset(0 0 0px 0 round 28px)' },
    ];
  }

  function show(i: number) {
    if (closing) finishClose();
    fill(i);
    sheet.showModal();
    sheet.scrollTop = 0;
    stopMedia = mountMedia();
    if (reduced()) return;
    sheet.animate(growFrames() ?? [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.85,.2,1)' });
    sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' });
  }

  function finishClose() {
    closing = false;
    sheet.close();
    sheet.getAnimations({ subtree: true }).forEach((x) => x.cancel());
    stopMedia();
    stopMedia = () => {};
    body.replaceChildren();
    document.title = homeTitle;
    current = -1;
  }

  function hide() {
    if (!sheet.open || closing) return;
    const k = reduced() ? null : growFrames();
    if (!k) { finishClose(); return; }
    closing = true;
    sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, pseudoElement: '::backdrop', fill: 'forwards' });
    const m = sheet.animate([k[1], k[0]], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    m.onfinish = () => { if (closing) finishClose(); };
  }

  function step(d: number) {
    if (!sheet.open || closing) return;
    const i = (current + d + order.length) % order.length;
    fill(i);
    history.replaceState({ entry: order[i] }, '', urlOf(i));
    sheet.scrollTop = 0;
    stopMedia = mountMedia();
    if (!reduced()) sheet.animate([{ transform: `translateX(${d * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  document.querySelectorAll<HTMLAnchorElement>('[data-open]').forEach((a) =>
    a.addEventListener('click', (e) => {
      // 새 탭으로 열기 등은 브라우저에 맡긴다
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const i = order.indexOf(a.dataset.open!);
      history.pushState({ entry: order[i] }, '', urlOf(i));
      show(i);
    }),
  );
  sheet.querySelectorAll<HTMLElement>('[data-step]').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.step))));
  sheet.querySelector('[data-close]')!.addEventListener('click', () => history.back());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) history.back(); });
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); history.back(); });

  addEventListener('popstate', (e) => {
    const i = order.indexOf(e.state?.entry);
    if (i < 0) hide();
    else if (!sheet.open || closing) show(i);
    else if (i !== current) { fill(i); stopMedia = mountMedia(); }
  });
}
