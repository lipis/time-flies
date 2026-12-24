import { Google_Sans } from "next/font/google";
import Link from "next/link";
import GitHubMark from "./GitHubMark";
import Mark from "./Mark";

// It has digits of equal width, so that the counters line up, and Greek for the
// labels. Check both before changing it: many fonts ignore "tabular-nums".
const googleSans = Google_Sans({
  subsets: ["latin", "greek"],
  variable: "--font-google-sans",
  // Next has no measurements for this font to build a fallback from
  adjustFontFallback: false,
});

interface Props {
  children: React.ReactNode;
  direction?: "since" | "until";
}

const Layout = ({ children, direction = "since" }: Props) => {
  return (
    <div
      className={`${googleSans.variable} flex min-h-dvh flex-col font-sans`}
      data-direction={direction}
    >
      <header className="mx-auto w-full max-w-3xl px-5 pt-5">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold">
          <Mark className="size-6 text-accent" />
          Time Flies
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl grow px-5 pt-10 pb-16 sm:pt-14">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 text-sm text-muted">
        <div className="flex flex-col items-center justify-center gap-x-8 border-t border-line py-6 sm:flex-row">
          <p>
            Made with ❤️ by{" "}
            <a
              className="inline-block py-2 font-semibold text-ink transition-colors hover:text-accent"
              href="https://lipis.dev"
            >
              Lipis
            </a>
          </p>
          <a
            className="inline-flex items-center gap-2 py-2 font-semibold text-ink transition-colors hover:text-accent"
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
