import { siteConfig } from '../config/site';
import type { Locale } from '../i18n/types';

const LANG_KEY = siteConfig.storageKeys.lang;
const EXIT_DURATION_MS = 160;
const ENTER_DURATION_MS = 320;

let exitTimer: ReturnType<typeof setTimeout> | undefined;
let enterTimer: ReturnType<typeof setTimeout> | undefined;

export function getCurrentLocale(): Locale {
  return document.documentElement.lang === 'en' ? 'en' : 'ja';
}

export function updateLanguageButtonUI(currentLang: Locale): void {
  const btnEn = document.getElementById('lang-btn-en');
  const btnJa = document.getElementById('lang-btn-ja');
  if (!btnEn || !btnJa) return;

  const isDark = document.documentElement.classList.contains('dark');
  const activeColor = isDark ? 'text-[#e05343]' : 'text-[#bf3a2b]';
  const inactiveColor = isDark ? 'text-[#a89f9f]' : 'text-[#5a5252]';
  const hoverColor = isDark ? 'hover:text-[#e05343]' : 'hover:text-[#bf3a2b]';

  const activeClasses = `font-bold ${activeColor} transition-colors`;
  const inactiveClasses = `${inactiveColor} ${hoverColor} transition-colors font-medium`;

  btnEn.className = currentLang === 'en' ? activeClasses : inactiveClasses;
  btnJa.className = currentLang === 'ja' ? activeClasses : inactiveClasses;
}

function applyLocale(nextLang: Locale): void {
  document.documentElement.lang = nextLang;
  try {
    localStorage.setItem(LANG_KEY, nextLang);
  } catch {
    // Storage may be unavailable
  }
  updateLanguageButtonUI(nextLang);
}

function switchLocaleWithTransition(nextLang: Locale): void {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  clearTimeout(exitTimer);
  clearTimeout(enterTimer);

  if (prefersReducedMotion) {
    root.classList.remove('lang-exiting', 'lang-entering');
    applyLocale(nextLang);
    return;
  }

  root.classList.remove('lang-entering');
  root.classList.add('lang-exiting');

  exitTimer = setTimeout(() => {
    applyLocale(nextLang);
    root.classList.remove('lang-exiting');
    root.classList.add('lang-entering');

    enterTimer = setTimeout(() => {
      root.classList.remove('lang-entering');
    }, ENTER_DURATION_MS);
  }, EXIT_DURATION_MS);
}

export function initLanguage(): void {
  updateLanguageButtonUI(getCurrentLocale());

  const toggleBtn = document.getElementById('lang-toggle');
  toggleBtn?.addEventListener('click', () => {
    const nextLang: Locale = getCurrentLocale() === 'ja' ? 'en' : 'ja';
    switchLocaleWithTransition(nextLang);
  });
}
