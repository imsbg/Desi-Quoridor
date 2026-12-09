import { LanguageCode } from './types';

const ODIA_DIGITS = ['୦', '୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯'] as const;

/**
 * Converts ASCII digits 0-9 into Odia script digits ୦-୯.
 */
export function toOdiaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => ODIA_DIGITS[Number(d)]);
}

/**
 * Formats a number (or numeric text like "9×9" or "2/6") in ASCII for EN
 * or Odia digits for Odia UI.
 */
export function formatNum(value: string | number, lang: LanguageCode): string {
  return lang === 'odia' ? toOdiaDigits(value) : String(value);
}
