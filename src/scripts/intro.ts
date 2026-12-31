// 랜딩 인트로: 알갱이가 링에 쌓이고 인사말이 타이핑된다 -> 100 에서 Hwan 이 켜진다 -> 링이 물러나고 인사말이 가운데로
// -> 앞 조각은 작은 머리글 자리로, Hwan 은 한 길로 이름 자리까지 날아가 Seung-hwan Jeon 으로 열린다 -> 사진, 소속, 링크, 목록.
// 모든 값은 지난 시간 하나(t, 초)에서 계산해 매 프레임 직접 쓴다.
import { makeGrains, loadCurve } from './grains';
import { bezier, clamp } from './math';
import { reduced } from './motion';
import { cssVar } from './theme';

const TEXT = 'Hi there, I\u2019m Hwan.';
const START = 0.5;
const LOAD = 2.6;
const FULL = START + LOAD;
/** 링이 물러나기 시작 */
const LEAVE = FULL + 0.7;
/** 가운데에 머문 인사말이 이름 자리로 날기 시작 */
const FLY = LEAVE + 1.25;
const END = FLY + 1.9;

const EASE = {
  slide: bezier(0.65, 0, 0.35, 1), expo: bezier(0.16, 1, 0.3, 1), ease: bezier(0.25, 0.1, 0.25, 1),
  out: bezier(0, 0, 0.58, 1), leave: bezier(0.55, 0, 0.9, 0.3), pop: bezier(0.2, 0.9, 0.3, 1.4),
};

// 글자마다 찍히는 시각. 사람이 치듯 고르지 않고, 쉼표 뒤와 이름 앞에서 잠깐 쉰다.
const KEYS: number[] = [];
[0, 0.09, 0.11, 0.16, 0.08, 0.07, 0.1, 0.08, 0.12, 0.3, 0.14, 0.13, 0.09, 0.1, 0.24, 0.11, 0.08, 0.1, 0.2]
  .reduce((t, gap) => { const at = t + gap * 0.86; KEYS.push(at); return at; }, START + 0.2);
const LAST_KEY = KEYS[KEYS.length - 1];
/** 100 에 닿고 한 박자 뒤, 이름이 켜지는 시각 */
const LIGHT = Math.max(LAST_KEY + 0.35, FULL + 0.25);

interface Flight { pad: number; leadScale: number; leadX: number; leadY: number; nameScale: number; nameX: number; nameY: number; seungW: number; jeonW: number; capW: number; lowW: number; fromBase: number; toBase: number }

const px = (v: number) => `${v.toFixed(2)}px`;

export function initIntro() {
  const root = document.documentElement;
  const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
  const el = {
    bg: $('.intro-bg'), ring: $('.intro-ring circle'), load: $('.intro-load'), num: $('.intro-num'), hi: $('.intro-hi'),
    lead: $('.i-lead'), name: $('.i-name'), seung: $('.i-seung'), hwan: $('.i-hwan'), h: $('.i-h'), cap: $('.i-cap'), low: $('.i-low'), wan: $('.i-wan'),
    jeon: $('.i-jeon'), base: $('.i-base'), dot: $('.i-dot'), caret: $('.i-caret'), ghost: $('.i-ghost'),
    kicker: $('.kicker span'), title: $('.who .name'), titleBase: $('.name-base'), photo: $('.photo'), toggle: $('.profile .theme-toggle'), columns: $('.columns'),
  };
  const seungText = el.seung.firstElementChild as HTMLElement;
  const jeonText = el.jeon.firstElementChild as HTMLElement;
  const rows = [...document.querySelectorAll<HTMLElement>('.school, .links .pill')];
  const groups = [...document.querySelectorAll<HTMLElement>('.group')];
  const page = [el.kicker, el.title, el.photo, el.toggle, el.columns, ...rows];
  const moving = [...page, el.bg, el.ring, el.load, el.hi, el.lead, el.name, el.seung, seungText, el.hwan, el.h, el.cap, el.low, el.jeon, el.dot, el.caret];
  let drawGrains: ReturnType<typeof makeGrains> | undefined;

  let raf = 0, last = 0, t = 0, opened = false;
  let flight: Flight | null = null;
  let waiting: IntersectionObserver | undefined;

  /** 가운데에 선 인사말의 두 조각과 첫 화면의 제자리를 한 번 잰다. 이때는 어느 쪽에도 배율이 없다. */
  function measure(): Flight | null {
    const box = (e: Element) => e.getBoundingClientRect();
    const fontSize = (e: Element) => parseFloat(getComputedStyle(e).fontSize);
    const hi = box(el.hi), lead = box(el.lead), name = box(el.name), base = box(el.base), kicker = box(el.kicker), title = box(el.title), titleBase = box(el.titleBase);
    if (!lead.width || !name.width || !title.width || !kicker.width) return null;
    const seungW = box(seungText).width, jeonW = box(jeonText).width, capW = box(el.cap).width, lowW = box(el.low).width || capW;
    return {
      pad: lead.left - hi.left, leadScale: fontSize(el.kicker) / fontSize(el.lead),
      leadX: kicker.left - lead.left, leadY: (kicker.top + kicker.bottom - lead.top - lead.bottom) / 2,
      nameScale: clamp(title.width / Math.max(1, name.width + seungW + jeonW - (capW - lowW)), 1, 4),
      nameX: title.left - name.left, nameY: titleBase.top - base.top,
      seungW, jeonW, capW, lowW, fromBase: base.top - name.top, toBase: titleBase.top - title.top,
    };
  }

  function frame() {
    const at = (from: number, length: number, e: (x: number) => number) => e((t - from) / length);
    const fg = cssVar('--fg');

    // 게이지와 숫자
    const percent = Math.round(loadCurve((t - START) / LOAD) * 100);
    const leaving = at(LEAVE, 0.45, EASE.leave);
    el.num.textContent = String(percent).padStart(3, '0');
    el.load.style.opacity = String(1 - leaving);
    el.load.style.transform = `scale(${1 - 0.15 * leaving})`;
    el.ring.style.opacity = String(0.12 * (1 - at(LEAVE, 0.5, EASE.ease)));
    drawGrains?.(t, fg);

    // 타이핑. 치는 동안 커서는 켜져 있고 쉴 때 깜빡인다
    let typed = 0;
    while (typed < KEYS.length && t >= KEYS[typed]) typed++;
    const idle = t - (typed ? KEYS[typed - 1] : START);
    const caret = t >= START && t < FLY && (idle < 0.42 || Math.floor((idle - 0.42) / 0.46) % 2 === 1);
    const part = (a: number, b: number) => TEXT.slice(a, clamp(typed, a, b));
    el.lead.textContent = part(0, 14);
    el.cap.textContent = part(14, 15);
    el.wan.textContent = part(15, 18);
    el.dot.textContent = part(18, 19);
    el.ghost.textContent = TEXT.slice(typed);
    el.caret.style.opacity = caret ? '1' : '0';

    // 이름이 켜진다
    const lit = t - LIGHT;
    const pop = lit < 0 ? 0 : lit < 0.17 ? EASE.pop(lit / 0.12) : 1 - EASE.out((lit - 0.17) / 0.5);
    el.hwan.style.fontWeight = String(lit < 0 ? 600 : Math.round(600 + 200 * EASE.out(lit / 0.1)));
    el.hwan.style.color = lit < 0 ? '' : fg;
    el.hwan.style.transform = `scale(${1 + 0.045 * pop})`;

    // 링 아래 -> 화면 가운데
    const centre = at(LEAVE + 0.1, 0.9, EASE.slide);
    el.hi.style.transform = `translateY(calc(${-158 * centre}px - ${50 * centre}%))`;
    if (!flight && t >= LEAVE + 1.05 && t < FLY + 0.02) flight = measure();

    // 가운데 -> 이름 자리
    if (t >= FLY && flight) fly(flight, at);

    // 넘겨주기: 앞 조각은 가는 길에 흐려지고 그 길 위에서 머리글이 나타난다. 이름은 다 열린 뒤 진짜 이름이 받는다.
    // 재지 못했으면 제자리에서 사라지고 첫 화면이 나타난다.
    const fade = at(FLY + 0.5, 0.6, EASE.ease);
    el.bg.style.opacity = String(1 - at(FLY + 0.08, 0.95, EASE.ease));
    el.lead.style.opacity = String(1 - at(FLY + 0.12, 0.3, EASE.ease));
    el.dot.style.opacity = String(1 - at(FLY, 0.09, EASE.ease));
    el.kicker.style.opacity = String(flight ? at(FLY + 0.62, 0.34, EASE.ease) : fade);
    el.name.style.opacity = String(1 - (flight ? at(FLY + 1.04, 0.1, EASE.ease) : at(FLY + 0.1, 0.4, EASE.ease)));
    el.title.style.opacity = String(flight ? Number(t >= FLY + 1.04) : fade);

    const rise = (e: HTMLElement, from: number, length: number, y: number, scale = 1) => {
      const m = at(from, length + 0.3, EASE.expo);
      e.style.opacity = String(at(from, length, EASE.ease));
      e.style.transform = m >= 1 ? '' : `translateY(${(1 - m) * y}px) scale(${scale + (1 - scale) * m})`;
    };
    rise(el.photo, FLY + 0.6, 0.6, 0, 0.9);
    rows.forEach((e, i) => rise(e, FLY + 0.8 + i * 0.07, 0.5, 14));
    rise(el.toggle, FLY + 1, 0.5, 0);

    if (t < FLY + 1.15) return;
    if (reduced()) el.columns.style.opacity = String(at(FLY + 1.15, 0.6, EASE.ease));
    else if (!opened) { opened = true; el.columns.style.opacity = ''; enterGroups(); }
  }

  function fly(f: Flight, at: (from: number, length: number, e: (x: number) => number) => number) {
    const m = at(FLY, 1.1, EASE.slide);
    const move = (x: number, y: number, s: number) => `translate(${px(x)}, ${px(y)}) scale(${s})`;
    const leadS = 1 + (f.leadScale - 1) * m, nameS = 1 + (f.nameScale - 1) * m;
    const openSeung = at(FLY + 0.5, 0.44, EASE.slide), openJeon = at(FLY + 0.56, 0.44, EASE.slide), lower = at(FLY + 0.56, 0.22, EASE.ease);
    // 앞에 Seung- 이 열려도 Hwan 이 옆으로 밀리지 않게 그만큼 되돌린다. 끝에서는 0
    const hold = f.seungW * (f.nameScale * m - openSeung * nameS);
    el.hi.style.textAlign = 'left';
    el.hi.style.paddingLeft = px(f.pad);
    el.lead.style.transform = move(f.leadX * m, f.leadY * m, leadS);
    el.kicker.style.transform = move(-f.leadX * (1 - m), -f.leadY * (1 - m), leadS / f.leadScale);
    el.name.style.transformOrigin = `0 ${px(f.fromBase)}`;
    el.name.style.transform = move(f.nameX * m + hold, f.nameY * m, nameS);
    el.title.style.transformOrigin = `0 ${px(f.toBase)}`;
    el.title.style.transform = m >= 1 ? '' : move(-f.nameX * (1 - m) + hold, -f.nameY * (1 - m), nameS / f.nameScale);
    el.seung.style.width = px(f.seungW * openSeung);
    seungText.style.marginLeft = px(-f.seungW * (1 - openSeung));
    el.seung.style.opacity = String(at(FLY + 0.56, 0.32, EASE.ease));
    el.jeon.style.width = px(f.jeonW * openJeon);
    el.jeon.style.opacity = String(at(FLY + 0.62, 0.32, EASE.ease));
    el.h.style.width = px(f.capW + (f.lowW - f.capW) * lower);
    el.cap.style.opacity = String(1 - lower);
    el.low.style.opacity = String(lower);
  }

  /** 목록이 차례로 올라온다. 화면 아래에 있는 구역은 내려가다 보일 때 */
  function enterGroups() {
    const up = (e: HTMLElement, delay: number) =>
      e.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    waiting = new IntersectionObserver((seen) => seen.forEach((s) => {
      if (!s.isIntersecting) return;
      waiting?.unobserve(s.target);
      const e = s.target as HTMLElement;
      e.style.opacity = '';
      up(e, 0);
    }), { rootMargin: '0px 0px -6% 0px' });
    let n = 0;
    groups.forEach((e) => {
      if (e.getBoundingClientRect().top < innerHeight) up(e, 80 + n++ * 60);
      else { e.style.opacity = '0'; waiting!.observe(e); }
    });
  }

  function reset() {
    waiting?.disconnect();
    moving.forEach((e) => e.removeAttribute('style'));
    groups.forEach((e) => { e.style.opacity = ''; });
  }

  function tick(now: number) {
    t += last ? clamp((now - last) / 1000, 0.001, 0.1) : 0.016;
    last = now;
    if (t >= END) { stop(); return; }
    frame();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (opened) moving.forEach((e) => e.removeAttribute('style'));
    else reset();
    delete root.dataset.intro;
    try { sessionStorage.setItem('intro', 'seen'); } catch { /* 저장할 수 없으면 다음에도 재생된다 */ }
  }

  function play() {
    cancelAnimationFrame(raf);
    reset();
    scrollTo(0, 0);
    t = 0; last = 0; opened = false; flight = null;
    drawGrains ??= makeGrains(document.querySelector<HTMLCanvasElement>('.intro-grains')!, START, LOAD, LEAVE);
    page.forEach((e) => { e.style.opacity = '0'; });
    root.dataset.intro = 'play';
    frame();
    raf = requestAnimationFrame(tick);
  }

  // 기다리지 않고 넘기기: 누르거나, 굴리거나, 아무 키
  const skip = () => { if (raf) stop(); };
  $('.intro').addEventListener('click', skip);
  addEventListener('wheel', skip, { passive: true });
  addEventListener('touchmove', skip, { passive: true });
  addEventListener('keydown', skip);
  addEventListener('resize', () => { if (raf && flight) stop(); });

  document.querySelector('[data-replay]')!.addEventListener('click', () => { if (!raf) play(); });
  if (root.dataset.intro) play();
}
