import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Globe,
  Play,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react';
import { DESI_GAMES_HOME_URL } from '../game/customBoards';
import { createMatchState } from '../game/engine';
import { useI18n } from '../i18n';
import { GameBoard } from './GameBoard';
import { CrownIcon } from './Icons';
import { SponsoredFooter } from './SponsoredFooter';

export interface HomeScreenProps {
  onOpenSetup: () => void;
  onQuickPlay: () => void;
  onOpenOnline: (tab?: 'host' | 'join' | 'live') => void;
  onOpenCustomDesigner: () => void;
}

const POPULAR_DESI_GAMES = [
  { name: 'Desi Games', url: 'https://imsbg.github.io/desigames/' },
  { name: 'Bagha Chheli', url: 'https://imsbg.github.io/bagha-chheli/' },
  { name: 'Chhaki Suna', url: 'https://imsbg.github.io/Chhaki-Suna/' },
  { name: 'DesiBingo', url: 'https://desibingo.netlify.app/' },
];

const SEO_EDITION_LINKS = [
  { slug: 'wall-rush', en: 'Wall Rush', odia: 'ୱାଲ୍‌ରସ୍' },
  { slug: 'quoridor-online', en: 'Quoridor Online', odia: 'କ୍ୱୋରିଡୋର ଅନଲାଇନ୍' },
  { slug: 'quoridor-game', en: 'Quoridor Game', odia: 'କ୍ୱୋରିଡୋର ଗେମ୍' },
  { slug: 'corridor-game', en: 'Corridor Game', odia: 'ଗଳି ରଣନୀତି' },
  { slug: 'wall-chess', en: 'Wall Chess', odia: 'ୱାଲ୍ ଚେସ୍' },
  { slug: '4-player-quoridor', en: '4-Player Quoridor', odia: '୪-ଖେଳାଳି କ୍ୱୋରିଡୋର' },
  { slug: 'center-crown', en: 'Center Crown', odia: 'ମଝି ରାଜମୁକୁଟ' },
  { slug: 'odia-quoridor', en: 'Odia Quoridor', odia: 'ଓଡ଼ିଆ କ୍ୱୋରିଡୋର' },
];

export function HomeScreen({
  onOpenSetup,
  onQuickPlay,
  onOpenOnline,
  onOpenCustomDesigner,
}: HomeScreenProps) {
  const { lang, t, setLanguage } = useI18n();

  const previewState = useMemo(() => {
    const state = createMatchState('crown-escape', 4, undefined, 'default', null, 'south');
    state.players[0].pos = { r: 6, c: 4 };
    state.players[1].pos = { r: 4, c: 2 };
    state.players[2].pos = { r: 2, c: 4 };
    state.players[3].pos = { r: 4, c: 6 };
    return state;
  }, []);

  const handleHighlightAction = (index: number) => {
    if (index === 0) {
      onOpenSetup();
    } else if (index === 1) {
      onOpenCustomDesigner();
    } else {
      onOpenOnline('host');
    }
  };

  return (
    <div className="cutting-mat-surface min-h-[100dvh] w-full flex flex-col justify-between gap-6 px-4 py-4 sm:px-8 sm:py-6 lg:px-14">
      {/* Sticky Single-Row Editorial Header */}
      <header className="w-full max-w-[1220px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <svg
            viewBox="0 0 64 64"
            className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="14"
              fill="#112b20"
              stroke="#2f624d"
              strokeWidth="2.5"
            />
            <rect x="10" y="10" width="44" height="44" rx="7" fill="#f3ede2" />
            <rect x="27" y="27" width="10" height="10" rx="2.5" fill="#f6dfa0" stroke="#c8911e" strokeWidth="1" />
            <rect x="14" y="37.2" width="23" height="3.2" rx="1.6" fill="#e33429" />
            <circle cx="32" cy="19" r="4.5" fill="#e33429" />
            <circle cx="32" cy="45" r="4.5" fill="#1e5ef3" />
          </svg>
          <span
            data-testid="home-header-brand"
            className="font-display text-[15px] min-[390px]:text-base sm:text-xl font-extrabold tracking-tight text-[#f7f2e8] whitespace-nowrap"
          >
            {t.brand.name}
          </span>
        </div>

        {/* Desktop section anchor links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-5 text-xs sm:text-sm font-semibold text-[#c4dbd0]"
        >
          <a
            href={DESI_GAMES_HOME_URL}
            data-testid="desi-games-nav-btn"
            className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
            {t.brand.homeBtn}
          </a>
          <a href="#rules" className="hover:text-white transition-colors whitespace-nowrap">
            {t.home.navRules}
          </a>
          <a href="#arenas" className="hover:text-white transition-colors whitespace-nowrap">
            {t.home.navArenas}
          </a>
          <a href="#faq" className="hover:text-white transition-colors whitespace-nowrap">
            {t.home.navFaq}
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div
            className="inline-flex items-center gap-0.5 p-0.5 sm:p-1 rounded-lg bg-[#0b1b14] border border-[#244536] shrink-0"
            role="group"
            aria-label={t.lang.switcherAria}
          >
            <Globe
              className="w-3.5 h-3.5 text-[#8cab9a] ml-1.5 mr-0.5 hidden sm:inline"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 py-1 text-[11px] sm:text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
              }`}
            >
              {t.lang.english}
            </button>
            <button
              type="button"
              onClick={() => setLanguage('odia')}
              aria-pressed={lang === 'odia'}
              className={`px-2 py-1 text-[11px] sm:text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'odia' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
              }`}
            >
              {t.lang.odia}
            </button>
          </div>

          <button
            type="button"
            data-testid="home-nav-play-btn"
            onClick={onOpenSetup}
            className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            {t.home.playNavBtn}
          </button>
        </div>
      </header>

      <main className="w-full max-w-[1220px] mx-auto flex flex-col gap-10 sm:gap-12">
        {/* Hero Article */}
        <article className="rounded-2xl bg-[#0b1d15]/92 border border-[#244737] p-5 sm:p-8 lg:p-10 shadow-[0_14px_40px_rgba(0,0,0,0.35)]">
          <div className="max-w-3xl">
            <p className="text-[11px] sm:text-xs font-mono-num font-bold tracking-wider uppercase text-[#fbbf24]">
              {t.home.kicker}
            </p>
            <h1
              data-testid="home-seo-h1"
              className="mt-2.5 font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#f7f2e8] leading-[1.15]"
            >
              {t.home.h1Title}
            </h1>
            <p className="mt-3.5 text-sm sm:text-base lg:text-lg text-[#c7ddd1] leading-relaxed">
              {t.home.heroSummary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                data-testid="home-play-now-btn"
                onClick={onOpenSetup}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-[#e33429] hover:bg-[#cc2b21] active:translate-y-[1px] text-white font-display text-base font-bold transition-colors shadow-[0_6px_18px_rgba(227,52,41,0.35)] whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {t.home.playNowBtn}
              </button>

              <button
                type="button"
                data-start="true"
                data-testid="home-quick-play-btn"
                onClick={onQuickPlay}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display text-sm sm:text-base font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                {t.home.quickPlayBtn}
              </button>

              <button
                type="button"
                onClick={() => onOpenOnline('host')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-lg bg-[#133224] hover:bg-[#194330] border border-[#2c5c46] text-[#e8f2ec] font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Wifi className="w-4 h-4 text-[#34d399]" aria-hidden="true" />
                {t.home.onlineRoomBtn}
              </button>

              <a
                href={DESI_GAMES_HOME_URL}
                data-testid="desi-games-home-btn"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[46px] rounded-lg border border-[#274b3a] bg-[#0a1912] hover:bg-[#132d21] text-sm font-semibold text-[#cfe2d7] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
                {t.brand.homeBtn}
              </a>
            </div>
          </div>
        </article>

        {/* Rules + Live Symmetric Board Showcase */}
        <section id="rules" className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[360px] sm:max-w-[420px]">
              <GameBoard
                state={previewState}
                interactionMode="move"
                wallOrientation="H"
                canLocalAct={false}
                previewOnly
              />
            </div>
            <p className="mt-3 text-center text-xs sm:text-sm text-[#a8c4b4] max-w-[400px] leading-relaxed">
              {t.home.boardPreviewCaption}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                {t.home.navRules}
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#f7f2e8] tracking-tight">
                {t.home.rulesHeading}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#b8cfc2]">{t.home.rulesSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {t.home.steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-xl bg-[#0d2118]/95 border border-[#244636] p-4 flex flex-col gap-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-sm font-extrabold text-[#fbbf24]">
                      {step.num}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#f7f2e8] leading-snug">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#bed5c8] leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Arenas, Custom 10x10 Designer & Multiplayer Highlights */}
        <section id="arenas" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                <CrownIcon className="w-4 h-4" />
                {t.home.navArenas}
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#f7f2e8] tracking-tight">
                {t.home.arenasHeading}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#a8c4b4] max-w-md">{t.home.arenasSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {t.home.highlights.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-xl bg-[#0d2118]/95 border border-[#244636] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[#fbbf24]">
                    {item.tag}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#f7f2e8]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#bed5c8] leading-relaxed">{item.body}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleHighlightAction(idx)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#fde68a] hover:text-white cursor-pointer self-start"
                >
                  {idx === 1 && <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ + Other Popular Desi Games */}
        <section id="faq" className="space-y-6">
          <div className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#f7f2e8] tracking-tight">
              {t.home.faqHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {t.home.faqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl bg-[#0b1c14]/95 border border-[#224333] p-4 sm:p-5 space-y-1.5"
                >
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#f7f2e8]">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b8cfc2] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          <nav
            aria-label={lang === 'odia' ? 'ଅନ୍ୟାନ୍ୟ ଗେମ୍ ମୋଡ୍ ଓ ପୃଷ୍ଠା' : 'Game Editions Directory'}
            className="rounded-xl bg-[#0b1c14]/90 border border-[#224333] px-4 py-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#fbbf24] shrink-0">
              {lang === 'odia' ? 'ଅନ୍ୟାନ୍ୟ ଗେମ୍ ମୋଡ୍ ଓ ପୃଷ୍ଠା' : 'More Ways to Play & Game Editions'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {SEO_EDITION_LINKS.map((ed) => {
                const isGhHost =
                  typeof window !== 'undefined' &&
                  (window.location.hostname.endsWith('.github.io') ||
                    window.location.pathname.startsWith('/Desi-Quoridor'));
                const editionHref = isGhHost
                  ? `https://imsbg.github.io/Desi-Quoridor/${ed.slug}/`
                  : `${import.meta.env.BASE_URL}${ed.slug}/`;
                return (
                  <a
                    key={ed.slug}
                    href={editionHref}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#133023] hover:bg-[#1a402f] border border-[#2c5944] text-xs font-semibold text-[#e7f1eb] transition-colors whitespace-nowrap"
                  >
                    {lang === 'odia' ? ed.odia : ed.en}
                  </a>
                );
              })}
            </div>
          </nav>

          <div className="rounded-xl bg-[#0b1c14]/90 border border-[#224333] px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                {t.home.popularGamesLabel}
              </div>
              <div className="text-xs text-[#9cb8a8]">{t.home.footerNote}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {POPULAR_DESI_GAMES.map((game) => (
                <a
                  key={game.name}
                  href={game.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#133023] hover:bg-[#1a402f] border border-[#2c5944] text-xs font-semibold text-[#e7f1eb] transition-colors whitespace-nowrap"
                >
                  <span>{game.name}</span>
                  <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SponsoredFooter />
    </div>
  );
}
