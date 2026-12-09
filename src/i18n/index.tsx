import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { enTranslations } from './en';
import { odiaTranslations } from './odia';
import {
  CANONICAL_BASE_URL,
  buildCanonicalUrl,
  buildLocalizedPath,
  resolveLanguageFromPath,
} from './router';
import { LanguageCode, TranslationDictionary } from './types';

const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: enTranslations,
  odia: odiaTranslations,
};

interface I18nContextValue {
  lang: LanguageCode;
  t: TranslationDictionary;
  setLanguage: (nextLang: LanguageCode) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  t: enTranslations,
  setLanguage: () => {},
});

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function setLinkHref(selector: string, href: string): void {
  const el = document.querySelector<HTMLLinkElement>(selector);
  if (el) el.setAttribute('href', href);
}

function syncSeoForLanguage(lang: LanguageCode, dict: TranslationDictionary): void {
  const canonicalUrl = buildCanonicalUrl(lang);

  document.documentElement.lang = lang === 'odia' ? 'or' : 'en';
  document.title = dict.meta.title;

  setMetaContent('meta[name="title"]', dict.meta.title);
  setMetaContent('meta[name="description"]', dict.meta.description);
  setMetaContent('meta[property="og:title"]', dict.meta.ogTitle);
  setMetaContent('meta[property="og:description"]', dict.meta.ogDescription);
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setMetaContent('meta[property="og:locale"]', lang === 'odia' ? 'or_IN' : 'en_US');
  setMetaContent('meta[name="twitter:url"]', canonicalUrl);
  setMetaContent('meta[name="twitter:title"]', dict.meta.ogTitle);
  setMetaContent('meta[name="twitter:description"]', dict.meta.ogDescription);

  setLinkHref('link[rel="canonical"]', canonicalUrl);
  setLinkHref('link[rel="alternate"][hreflang="en"]', `${CANONICAL_BASE_URL}/`);
  setLinkHref('link[rel="alternate"][hreflang="or"]', `${CANONICAL_BASE_URL}/odia`);
  setLinkHref('link[rel="alternate"][hreflang="x-default"]', `${CANONICAL_BASE_URL}/`);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return 'en';
    const resolved = resolveLanguageFromPath(window.location.pathname, window.location.search);
    const nextSearch = resolved.cleanSearch ?? window.location.search;
    if (resolved.redirectPath || nextSearch !== window.location.search) {
      const targetPath = resolved.redirectPath ?? window.location.pathname;
      const target = `${targetPath}${nextSearch}${window.location.hash}`;
      window.history.replaceState(null, '', target);
    }
    return resolved.lang;
  });

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveLanguageFromPath(window.location.pathname, window.location.search);
      const nextSearch = resolved.cleanSearch ?? window.location.search;
      if (resolved.redirectPath || nextSearch !== window.location.search) {
        const targetPath = resolved.redirectPath ?? window.location.pathname;
        const target = `${targetPath}${nextSearch}${window.location.hash}`;
        window.history.replaceState(null, '', target);
      }
      setLangState(resolved.lang);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep HTML lang, title, canonical, hreflang, and social meta tags in sync
  useEffect(() => {
    syncSeoForLanguage(lang, TRANSLATIONS[lang]);
  }, [lang]);

  const setLanguage = useCallback((nextLang: LanguageCode) => {
    const targetPath = buildLocalizedPath(window.location.pathname, nextLang);
    const targetUrl = `${targetPath}${window.location.search}${window.location.hash}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetUrl);
    }
    setLangState(nextLang);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      t: TRANSLATIONS[lang],
      setLanguage,
    }),
    [lang, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
