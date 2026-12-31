export type Theme = 'light' | 'black';
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'black' ? 'black' : 'light');
export const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function initTheme() {
  document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const next: Theme = getTheme() === 'black' ? 'light' : 'black';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch { /* 저장할 수 없으면 이번 화면에서만 */ }
      document.dispatchEvent(new Event('themechange'));
    }),
  );
}
