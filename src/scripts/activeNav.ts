const CLICK_LOCK_MS = 800;
const TOP_THRESHOLD_PX = 80;
const BOTTOM_THRESHOLD_PX = 40;

export function initActiveNav(): void {
  const header = document.getElementById('site-header');
  if (!header || header.dataset.isHome !== 'true') return;

  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('#nav-list a.nav-link'),
  );
  const sections = links
    .map((link) => {
      const id = link.dataset.section;
      return id ? document.getElementById(id) : null;
    })
    .filter((section): section is HTMLElement => section !== null);

  if (!sections.length) return;

  let activeId: string | null = null;
  let isClickScrolling = false;
  let clickTimer: ReturnType<typeof setTimeout> | undefined;

  const setActive = (id: string): void => {
    if (!id || id === activeId) return;
    activeId = id;

    for (const link of links) {
      const isActive = link.dataset.section === id;
      link.classList.toggle('is-active', isActive);
      link.querySelectorAll('.nav-bracket').forEach((bracket) => {
        bracket.classList.toggle('hidden', !isActive);
      });
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  const releaseClickLock = (): void => {
    clearTimeout(clickTimer);
    isClickScrolling = false;
  };

  for (const link of links) {
    link.addEventListener('click', () => {
      const id = link.dataset.section;
      if (!id) return;
      isClickScrolling = true;
      clearTimeout(clickTimer);
      setActive(id);
      clickTimer = setTimeout(releaseClickLock, CLICK_LOCK_MS);
    });
  }

  document.addEventListener(
    'scrollend',
    () => {
      if (isClickScrolling) releaseClickLock();
    },
    { passive: true },
  );

  const observer = new IntersectionObserver(
    (entries) => {
      if (isClickScrolling) return;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      }
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));

  const checkScrollBounds = (): void => {
    if (isClickScrolling) return;
    if (window.scrollY < TOP_THRESHOLD_PX) {
      setActive(sections[0].id);
    } else if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - BOTTOM_THRESHOLD_PX
    ) {
      setActive(sections[sections.length - 1].id);
    }
  };

  window.addEventListener('scroll', checkScrollBounds, { passive: true });

  const initialHash = window.location.hash.replace('#', '');
  const initialId = sections.some((s) => s.id === initialHash)
    ? initialHash
    : sections[0].id;
  setActive(initialId);
}
