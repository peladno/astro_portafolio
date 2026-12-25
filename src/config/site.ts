export const siteConfig = {
  author: 'Javier Pérez Urrutia',
  defaultTitle: 'Javier Pérez | Full Stack & Mobile Developer',
  notFoundTitle: '404 | Javier Pérez',
  description:
    'Javier Pérez - Software Engineer & Full Stack Developer specializing in TypeScript, React, Node.js, and systems programming in C and Python.',
  ogImage: '/images/profile.webp',
  email: {
    user: 'j.perezurrutia',
    domain: 'gmail.com',
    address: 'j.perezurrutia@gmail.com',
  },
  social: {
    github: 'https://github.com/peladno',
    linkedin: 'https://www.linkedin.com/in/javier-perez-u/',
  },
  resumes: {
    en: '/JavierPerez_Resume_EN.pdf',
    ja: '/JavierPerez_Resume_JA.pdf',
  },
  storageKeys: {
    lang: 'portfolio_lang',
    colorScheme: 'color-scheme',
    legacyTheme: 'portfolio_theme',
    lastContactSent: 'last_contact_sent',
  },
  contactForm: {
    rateLimitMs: 30_000,
    maxMessageLength: 2000,
    minNameLength: 2,
    minMessageLength: 10,
  },
} as const;
