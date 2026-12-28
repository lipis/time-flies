import { Direction, PALETTES, Theme, themeCss } from "@/lib/themes";
import { homePath, SITE_URL } from "@/lib/timer";
import { useTexts } from "@/lib/useTexts";
import { LOCALES, localizePath } from "@/locales";
import { Google_Sans, Ubuntu_Sans_Mono } from "next/font/google";
import Head from "next/head";
import Link from "next/link";
import Backdrop from "./Backdrop";
import GitHubMark from "./GitHubMark";
import LanguagePicker from "./LanguagePicker";
import Mark from "./Mark";

// It has digits of equal width, so that the counters line up, and Greek for the
// labels. Check both before changing it: many fonts ignore "tabular-nums".
const googleSans = Google_Sans({
  subsets: ["latin", "greek"],
  variable: "--font-google-sans",
  // Next has no measurements for this font to build a fallback from
  adjustFontFallback: false,
});

// For the Matrix and Terminal themes. Only downloaded when one of them is on.
const mono = Ubuntu_Sans_Mono({
  subsets: ["latin", "greek"],
  variable: "--font-mono",
  preload: false,
});

interface Props {
  children: React.ReactNode;
  // Where this page is, without the language
  path: string;
  direction?: Direction;
  theme?: Theme;
}

const Layout = ({
  children,
  path,
  direction = "since",
  theme = "classic",
}: Props) => {
  const texts = useTexts();

  return (
    <div
      className={`${googleSans.variable} ${mono.variable} isolate flex min-h-dvh flex-col font-sans print:min-h-0`}
      data-direction={direction}
      data-theme={theme}
    >
      <Head>
        {LOCALES.map((locale) => (
          <link
            key={`alternate-${locale}`}
            rel="alternate"
            hrefLang={locale}
            href={SITE_URL + localizePath(path, locale)}
          />
        ))}
        {theme === "classic" ? (
          <>
            <meta
              key="theme-light"
              name="theme-color"
              content="#edf2f6"
              media="(prefers-color-scheme: light)"
            />
            <meta
              key="theme-dark"
              name="theme-color"
              content="#0b131b"
              media="(prefers-color-scheme: dark)"
            />
          </>
        ) : (
          <>
            <meta
              key="theme"
              name="theme-color"
              content={PALETTES[theme].paper}
            />
            <style key="theme-css">{themeCss(theme)}</style>
          </>
        )}
      </Head>
      <Backdrop theme={theme} direction={direction} />

      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pt-5 print:max-w-none print:p-0">
        <Link
          href={homePath(theme)}
          className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight"
        >
          <Mark className="size-9 text-accent" />
          <span>
            Time <span className="inline-block -skew-x-10">Flies</span>
          </span>
        </Link>
        <LanguagePicker path={path} />
      </header>

      <main className="mx-auto w-full max-w-3xl grow px-5 pt-10 pb-16 sm:pt-14 print:max-w-none print:px-0 print:pt-8 print:pb-6">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 text-sm text-muted print:max-w-none print:px-0">
        <div className="flex flex-col items-center justify-center gap-x-8 border-t border-line py-6 sm:flex-row print:py-2">
          <p>
            {texts.madeBy}{" "}
            <a
              className="inline-block py-2 font-semibold text-ink transition-colors hover:text-accent"
              href="https://lipis.dev"
            >
              Lipis
            </a>
          </p>
          <a
            className="inline-flex items-center gap-2 py-2 font-semibold text-ink transition-colors hover:text-accent print:hidden"
            href="https://github.com/lipis/time-flies"
          >
            <GitHubMark className="size-5" />
            lipis/time-flies
          </a>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
