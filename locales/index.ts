import { el } from "./el";
import { en, Texts } from "./en";

// To add a language, write its texts in a file like the others, and list it
// here and in next.config.mjs. A text that is missing fails the type check.
export const TEXTS = { en, el } satisfies Record<string, Texts>;

export type { Texts, Unit } from "./en";
export type Locale = keyof typeof TEXTS;

export const LOCALES = Object.keys(TEXTS) as Locale[];

// Its addresses have no prefix, so old links keep working
export const DEFAULT_LOCALE: Locale = "en";

export const toLocale = (value?: string | string[]): Locale =>
  LOCALES.find((locale) => locale === value) ?? DEFAULT_LOCALE;

// "/?d=2030-01-01" is "/el?d=2030-01-01" in Greek. Next does this for its own
// links, but not for the ones that leave the site.
export const localizePath = (path: string, locale: Locale) =>
  locale === DEFAULT_LOCALE
    ? path
    : `/${locale}${path.replace(/^\/(?=\?|$)/, "")}`;
