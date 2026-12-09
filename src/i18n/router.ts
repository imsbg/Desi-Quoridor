import { LanguageCode } from './types';

export interface PathResolution {
  lang: LanguageCode;
  redirectPath: string | null;
}

/**
 * Resolves UI language and canonical redirect path from URL pathname:
 * - /or or /od -> redirects to /odia (Odia UI)
 * - /english -> redirects to /en (English UI)
 * - /odia -> Odia UI
 * - /en or / (default) -> English UI
 */
export function resolveLanguageFromPath(pathname: string): PathResolution {
  const clean = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';

  if (clean === '/or' || clean === '/od' || clean.startsWith('/or/') || clean.startsWith('/od/')) {
    return { lang: 'odia', redirectPath: '/odia' };
  }

  if (clean === '/odia' || clean.startsWith('/odia/')) {
    return { lang: 'odia', redirectPath: null };
  }

  if (clean === '/english' || clean.startsWith('/english/')) {
    return { lang: 'en', redirectPath: '/en' };
  }

  if (clean === '/en' || clean.startsWith('/en/')) {
    return { lang: 'en', redirectPath: null };
  }

  // Default UI is English
  return { lang: 'en', redirectPath: null };
}
