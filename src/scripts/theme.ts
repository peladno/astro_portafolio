import { siteConfig } from '../config/site';
import { updateLanguageButtonUI } from './language';

type ColorScheme = 'light' | 'dark';

const { colorScheme: SCHEME_KEY, legacyTheme: LEGACY_KEY } =
  siteConfig.storageKeys;

function isValidScheme(value: string | null): value is ColorScheme {
  return value === 'dark' || value === 'light';
}

function readStoredScheme(): ColorScheme | null {
  try {
    const value = localStorage.getItem(SCHEME_KEY);
    return isValidScheme(value) ? value : null;
  } catch {
    return null;
  }
}

function persistScheme(scheme: ColorScheme | null): void {
  try {
    if (scheme) {
      localStorage.setItem(SCHEME_KEY, scheme);
    } else {
      localStorage.removeItem(SCHEME_KEY);
    }
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Storage may be unavailable in restricted contexts
  }
}

export function applyColorScheme(stored: string | null): void {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  const valid = isValidScheme(stored);
  if (meta) {
    meta.content = valid ? stored : 'light dark';
  }

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = valid ? stored === 'dark' : systemDark;
  document.documentElement.classList.toggle('dark', isDark);

  const currentLang = document.documentElement.lang === 'en' ? 'en' : 'ja';
  updateLanguageButtonUI(currentLang);
}

function runCircularThemeTransition(
  triggerEl: HTMLElement,
  updateDom: () => void,
): void {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  if (!document.startViewTransition || prefersReducedMotion) {
    updateDom();
    return;
  }

  const rect = triggerEl.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  document.documentElement.classList.add('theme-transitioning');

  const transition = document.startViewTransition(updateDom);

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 550,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {});

  transition.finished.finally(() => {
    document.documentElement.classList.remove('theme-transitioning');
  });
}

export function initTheme(): void {
  const themeBtn = document.getElementById('theme-toggle');
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  themeBtn?.addEventListener('click', () => {
    const currentlyDark = document.documentElement.classList.contains('dark');
    const target: ColorScheme = currentlyDark ? 'light' : 'dark';
    const systemScheme: ColorScheme = mediaQuery.matches ? 'dark' : 'light';
    const nextStored: ColorScheme | null =
      target === systemScheme ? null : target;

    runCircularThemeTransition(themeBtn, () => {
      persistScheme(nextStored);
      applyColorScheme(nextStored);
    });
  });

  mediaQuery.addEventListener('change', () => {
    if (!readStoredScheme()) {
      applyColorScheme(null);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === SCHEME_KEY) {
      applyColorScheme(event.newValue);
    }
  });
}
