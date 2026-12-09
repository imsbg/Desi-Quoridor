import { LanguageCode } from './types';

export const CANONICAL_BASE_URL = 'https://imsbg.github.io/Desi-Quoridor';
export const GITHUB_PAGES_MOUNT_PATH = '/Desi-Quoridor';

export interface PathResolution {
  lang: LanguageCode;
  redirectPath: string | null;
  cleanSearch?: string;
}

/**
 * Extracts optional GitHub Pages repo mount prefix (e.g. /Desi-Quoridor)
 * so routes work identically at `/` (localhost / preview) and `/Desi-Quoridor/` (GitHub Pages).
 */
export function splitMountPrefix(pathname: string): {
  mountPrefix: string;
  routePath: string;
} {
  const trimmed = pathname.trim();
  const lower = trimmed.toLowerCase();
  const mountLower = GITHUB_PAGES_MOUNT_PATH.toLowerCase();

  if (lower === mountLower || lower.startsWith(`${mountLower}/`)) {
    const mountPrefix = trimmed.slice(0, GITHUB_PAGES_MOUNT_PATH.length);
    const rest = trimmed.slice(GITHUB_PAGES_MOUNT_PATH.length) || '/';
    return { mountPrefix, routePath: rest.startsWith('/') ? rest : `/${rest}` };
  }

  return { mountPrefix: '', routePath: trimmed || '/' };
}

export function buildLocalizedPath(currentPathname: string, nextLang: LanguageCode): string {
  const { mountPrefix } = splitMountPrefix(currentPathname);
  const langSegment = nextLang === 'odia' ? '/odia' : '/en';
  return `${mountPrefix}${langSegment}`;
}

export function buildCanonicalUrl(lang: LanguageCode): string {
  return lang === 'odia' ? `${CANONICAL_BASE_URL}/odia` : `${CANONICAL_BASE_URL}/`;
}

/**
 * Resolves UI language and canonical redirect path from URL pathname + query:
 * - Supports GitHub Pages 404 fallback `?p=/odia` or `?p=/or`
 * - Supports `?lang=odia|or|od|en|english`
 * - /or or /od -> redirects to /odia (Odia UI)
 * - /english -> redirects to /en (English UI)
 * - /odia -> Odia UI
 * - /en or / (default) -> English UI
 */
export function resolveLanguageFromPath(pathname: string, search?: string): PathResolution {
  const { mountPrefix, routePath } = splitMountPrefix(pathname);

  const params = new URLSearchParams(search ?? '');
  const restoredParam = params.get('p');
  const queryLang = params.get('lang')?.trim().toLowerCase();

  let effectiveRoute = routePath;
  let restoredFrom404 = false;

  if (restoredParam) {
    restoredFrom404 = true;
    const rawRestored = restoredParam.startsWith('/') ? restoredParam : `/${restoredParam}`;
    const qIdx = rawRestored.indexOf('?');
    if (qIdx !== -1) {
      effectiveRoute = rawRestored.slice(0, qIdx) || '/';
      const innerParams = new URLSearchParams(rawRestored.slice(qIdx + 1));
      innerParams.forEach((v, k) => {
        if (!params.has(k)) params.set(k, v);
      });
    } else {
      effectiveRoute = rawRestored;
    }
    params.delete('p');
  }

  const nextSearchStr = params.toString();
  const cleanSearch = nextSearchStr ? `?${nextSearchStr}` : '';
  const clean = effectiveRoute.trim().toLowerCase().replace(/\/+$/, '') || '/';

  const buildResult = (lang: LanguageCode, redirectPath: string | null): PathResolution =>
    search !== undefined ? { lang, redirectPath, cleanSearch } : { lang, redirectPath };

  if (clean === '/or' || clean === '/od' || clean.startsWith('/or/') || clean.startsWith('/od/')) {
    return buildResult('odia', `${mountPrefix}/odia`);
  }

  if (clean === '/odia' || clean.startsWith('/odia/')) {
    return buildResult('odia', restoredFrom404 ? `${mountPrefix}/odia` : null);
  }

  if (clean === '/english' || clean.startsWith('/english/')) {
    return buildResult('en', `${mountPrefix}/en`);
  }

  if (clean === '/en' || clean.startsWith('/en/')) {
    return buildResult('en', restoredFrom404 ? `${mountPrefix}/en` : null);
  }

  if (queryLang === 'odia' || queryLang === 'or' || queryLang === 'od') {
    return buildResult('odia', `${mountPrefix}/odia`);
  }

  if (queryLang === 'en' || queryLang === 'english') {
    return buildResult('en', `${mountPrefix}/en`);
  }

  // Default UI is English
  return buildResult('en', restoredFrom404 ? `${mountPrefix || ''}/` : null);
}

export interface LandingDetectionInput {
  hostname?: string;
  pathname?: string;
  search?: string;
  baseUrl?: string;
}

/**
 * Returns true when running on GitHub Pages (imsbg.github.io or /Desi-Quoridor build/path).
 * Netlify (desiquoridor.netlify.app) and local dev return false and open the main game screen directly.
 */
export function isGitHubPagesEnvironment(input: LandingDetectionInput): boolean {
  const host = (input.hostname ?? '').trim().toLowerCase();
  const path = (input.pathname ?? '').trim().toLowerCase();
  const base = (input.baseUrl ?? '').trim().toLowerCase();

  if (host === 'imsbg.github.io' || host.endsWith('.github.io')) {
    return true;
  }
  if (path === '/desi-quoridor' || path.startsWith('/desi-quoridor/')) {
    return true;
  }
  if (base.startsWith('/desi-quoridor')) {
    return true;
  }
  return false;
}

/**
 * Only GitHub Pages (or explicit ?home=1) shows the editorial rules/Play homescreen by default.
 * Netlify (https://desiquoridor.netlify.app/) and normal previews launch straight into the main game screen.
 */
export function shouldStartOnLandingHome(input: LandingDetectionInput): boolean {
  const params = new URLSearchParams(input.search ?? '');
  if (params.get('room') || params.get('autostart') === '1' || params.get('play') === '1') {
    return false;
  }
  if (params.get('home') === '1') {
    return true;
  }
  return isGitHubPagesEnvironment(input);
}

