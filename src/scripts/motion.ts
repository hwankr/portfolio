/** 기기에서 움직임 줄이기를 켰는가. 인트로는 이 설정과 상관없이 재생한다(이 사이트의 첫인상이라 정해 둔 것). */
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
