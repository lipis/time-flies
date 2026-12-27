import { useLocale } from "@/lib/useTexts";
import { Locale, LOCALES, TEXTS } from "@/locales";
import Link from "next/link";

const YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

// next.config.mjs reads it, to open the site in the same language next time
const remember = (locale: Locale) => {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${YEAR_IN_SECONDS}; samesite=lax`;
};

// The other languages, each one in its own words
const LanguagePicker = ({ path }: { path: string }) => {
  const current = useLocale();

  return (
    <nav
      className="flex gap-4 text-sm print:hidden"
      aria-label={TEXTS[current].languages}
    >
      {LOCALES.filter((locale) => locale !== current).map((locale) => (
        // Shallow, so that a form that is half filled in stays as it is
        <Link
          key={locale}
          className="py-2 font-semibold text-ink transition-colors hover:text-accent"
          href={path}
          locale={locale}
          lang={locale}
          hrefLang={locale}
          onClick={() => remember(locale)}
          scroll={false}
          shallow
          replace
        >
          {TEXTS[locale].language}
        </Link>
      ))}
    </nav>
  );
};

export default LanguagePicker;
