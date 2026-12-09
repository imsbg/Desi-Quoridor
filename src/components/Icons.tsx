import React from 'react';
import { PLAYER_PALETTES, PlayerSide } from '../game/types';
import { useI18n } from '../i18n';

function DesiGaliEmblemSvg({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dg-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#17382b" />
          <stop offset="100%" stopColor="#0b1d16" />
        </linearGradient>
        <radialGradient id="dg-blue" cx="34%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#76a9ff" />
          <stop offset="55%" stopColor="#1e5ef3" />
          <stop offset="100%" stopColor="#123996" />
        </radialGradient>
        <radialGradient id="dg-red" cx="34%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#ff857d" />
          <stop offset="55%" stopColor="#e33429" />
          <stop offset="100%" stopColor="#961a12" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#dg-bg)" stroke="#2f624d" strokeWidth="2" />
      <rect x="10" y="10" width="44" height="44" rx="7" fill="#f3ede2" />
      <path d="M6 17 L17 6 L21 10 L10 21 Z" fill="#dfd0ae" opacity="0.95" />
      <path d="M47 6 L58 17 L54 21 L43 10 Z" fill="#dfd0ae" opacity="0.95" />
      <path d="M6 47 L17 58 L21 54 L10 43 Z" fill="#dfd0ae" opacity="0.95" />
      <path d="M47 58 L58 47 L54 43 L43 54 Z" fill="#dfd0ae" opacity="0.95" />
      <rect x="14" y="14" width="10" height="10" rx="2.5" fill="#cdd7e5" />
      <rect x="27" y="14" width="10" height="10" rx="2.5" fill="#cdd7e5" />
      <rect x="40" y="14" width="10" height="10" rx="2.5" fill="#cdd7e5" />
      <rect x="14" y="27" width="10" height="10" rx="2.5" fill="#e6ddd0" />
      <rect x="27" y="27" width="10" height="10" rx="2.5" fill="#f6dfa0" stroke="#c8911e" strokeWidth="1" />
      <rect x="40" y="27" width="10" height="10" rx="2.5" fill="#e6ddd0" />
      <rect x="14" y="40" width="10" height="10" rx="2.5" fill="#e4cfc9" />
      <rect x="27" y="40" width="10" height="10" rx="2.5" fill="#e4cfc9" />
      <rect x="40" y="40" width="10" height="10" rx="2.5" fill="#e4cfc9" />
      <rect x="14" y="37.2" width="23" height="3.2" rx="1.6" fill="#e33429" stroke="#8e1a12" strokeWidth="0.6" />
      <path
        d="M29 34.5 L28.2 30.2 L30.6 31.8 L32 29 L33.4 31.8 L35.8 30.2 L35 34.5 Z"
        fill="#f59e0b"
        stroke="#6b3406"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="19" r="4.3" fill="url(#dg-red)" stroke="#881912" strokeWidth="0.9" />
      <circle cx="32" cy="45" r="4.3" fill="url(#dg-blue)" stroke="#11348a" strokeWidth="0.9" />
    </svg>
  );
}

export function DesiGaliLogo({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();

  if (compact) {
    return (
      <div className="flex items-center gap-2 select-none shrink-0">
        <DesiGaliEmblemSvg className="w-8 h-8 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
        <span className="hidden sm:inline font-display text-lg font-extrabold tracking-tight text-[#f4efe6] whitespace-nowrap">
          {t.brand.name}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 sm:gap-4 select-none min-w-0">
      <DesiGaliEmblemSvg className="w-11 h-11 sm:w-16 sm:h-16 shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]" />
      <div className="min-w-0">
        <h1
          data-testid="hero-brand-title"
          className="font-display text-[22px] min-[390px]:text-[25px] sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#f7f2e8] leading-tight whitespace-nowrap"
        >
          {t.brand.name}
        </h1>
        <p className="mt-1 text-xs sm:text-base text-[#b8cfc2] font-medium leading-snug">
          {t.brand.tagline}
        </p>
      </div>
    </div>
  );
}

export function CrownIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M5 23 L3.5 11 L10.5 15.5 L16 6.5 L21.5 15.5 L28.5 11 L27 23 Z"
        fill="#f59e0b"
        stroke="#6b3406"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M7 23 L6 13.5 L11.5 17 L16 9.5 L20.5 17 L26 13.5 L25 23 Z"
        fill="#fde047"
        opacity="0.72"
      />
      <rect x="5" y="23" width="22" height="4" rx="1.5" fill="#d97706" stroke="#6b3406" strokeWidth="1.8" />
      <circle cx="16" cy="19.5" r="2" fill="#dc2626" />
      <circle cx="10" cy="20" r="1.3" fill="#10b981" />
      <circle cx="22" cy="20" r="1.3" fill="#2563eb" />
    </svg>
  );
}

export function PawnToken({
  side,
  hasCrown = false,
  isActive = false,
  sizeClass = 'w-[74%] h-[74%]',
}: {
  side: PlayerSide;
  hasCrown?: boolean;
  isActive?: boolean;
  sizeClass?: string;
}) {
  const palette = PLAYER_PALETTES[side];
  const gradId = `pawn-grad-${side}`;

  return (
    <div
      className={`relative flex items-center justify-center ${sizeClass} animate-pawn-pop select-none`}
    >
      {isActive && (
        <span
          className="absolute -inset-1 rounded-full border-2 pointer-events-none"
          style={{
            borderColor: palette.fill,
            boxShadow: `0 0 0 2px rgba(255,255,255,0.85)`,
          }}
        />
      )}
      <svg viewBox="0 0 40 40" className="w-full h-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.34)]">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="55%" stopColor={palette.fill} />
            <stop offset="100%" stopColor={palette.dark} />
          </radialGradient>
        </defs>
        <circle
          cx="20"
          cy="20"
          r="16.5"
          fill={`url(#${gradId})`}
          stroke={palette.dark}
          strokeWidth="2"
        />
        {/* Crisp top specular highlight matching reference pawns */}
        <ellipse cx="15" cy="13.5" rx="5.2" ry="3.2" fill="#ffffff" opacity="0.45" transform="rotate(-24 15 13.5)" />
        {/* Subtle inner rim */}
        <circle cx="20" cy="20" r="12.5" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.2" />
      </svg>

      {hasCrown && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-[70%] h-[70%] pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
          <CrownIcon className="w-full h-full" />
        </div>
      )}
    </div>
  );
}
