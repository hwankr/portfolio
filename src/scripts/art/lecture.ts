import { seg, smooth } from '../math';

/** 강의 화면: 필기가 그려지고, 글자만 줄마다 한국어에서 영어로 닦인다 */
export function lecture(screen: HTMLElement) {
  const all = <T extends Element>(s: string) => [...screen.querySelectorAll<T>(s)];
  const ink = all<SVGPathElement>('[data-ink]'), ko = all<HTMLElement>('.ko'), en = all<HTMLElement>('.en');
  const strokes = [[0.16, 0.24], [0.26, 0.38], [0.4, 0.48], [0.48, 0.52]];
  return (p: number) => {
    ink.forEach((e, i) => { e.style.strokeDashoffset = String(1 - seg(p, strokes[i][0], strokes[i][1])); });
    ko.forEach((e, i) => {
      const x = smooth(seg(p, 0.62 + i * 0.07, 0.78 + i * 0.07)) * 104 - 2;
      const same = (e.offsetWidth * x) / Math.max(1, en[i].offsetWidth); // 길이가 다른 영어 줄에서 같은 자리
      e.style.clipPath = `inset(-20% -2% -20% ${x}%)`;
      en[i].style.clipPath = `inset(-20% ${100 - (x > 101.5 ? 104 : same)}% -20% -2%)`;
    });
  };
}
