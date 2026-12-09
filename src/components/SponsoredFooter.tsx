import React, { useState } from 'react';
import { Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';

export const SPONSORED_APP = {
  appName: 'Odia Bhasa App',
  appLogoUrl: 'https://imsbg.github.io/odiabhasa/images/app.png',
  downloadButtonUrl: 'https://play.google.com/store/apps/details?id=in.sandeep.odiabhasa',
};

export function SponsoredFooter() {
  const { t } = useI18n();
  const [imageError, setImageError] = useState(false);

  return (
    <aside
      aria-label={t.sponsor.ariaLabel}
      data-testid="sponsored-footer-card"
      className="sticky bottom-1.5 sm:bottom-3 z-30 w-full max-w-[1220px] mx-auto rounded-xl bg-[#0b1d15]/95 backdrop-blur-md border border-[#2c5442] px-3 py-2 sm:px-4 sm:py-2.5 text-[#f4efe6] shadow-[0_10px_30px_rgba(0,0,0,0.48)]"
    >
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {SPONSORED_APP.appLogoUrl && !imageError ? (
              <img
                src={SPONSORED_APP.appLogoUrl}
                alt={`${t.sponsor.appName} logo`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-cover border border-[#2f5a46] bg-[#11291f]"
              />
            ) : (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#163a2b] border border-[#2f5a46] flex items-center justify-center font-display text-base font-extrabold text-[#f59e0b]">
                ଓ
              </div>
            )}
            <span
              className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#149254] ring-2 ring-[#0b1d15]"
              title={t.sponsor.verifiedTitle}
            >
              <ShieldCheck className="h-2.5 w-2.5 text-white" aria-hidden="true" />
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#fbbf24] shrink-0">
                {t.sponsor.sponsoredBadge}
              </span>
              <span className="text-[#4a6f5d]" aria-hidden="true">
                ·
              </span>
              <h4 className="font-display font-bold text-sm text-[#f7f2e8] truncate">
                {t.sponsor.appName}
              </h4>
            </div>
            <p className="text-xs text-[#9cb8a8] truncate mt-0.5">{t.sponsor.description}</p>
          </div>
        </div>

        <a
          href={SPONSORED_APP.downloadButtonUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.sponsor.downloadNow}</span>
          <ExternalLink className="w-3 h-3 opacity-65 hidden sm:inline" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
