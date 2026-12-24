import { Google_Sans } from "next/font/google";
import Link from "next/link";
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

      <footer className="mx-auto w-full max-w-3xl px-5 pb-6 text-sm text-muted">
        Made with ❤️ by{" "}
        <a className="text-button" href="https://lipis.dev">
          Lipis
        </a>
        .{" "}
        <a className="text-button" href="https://github.com/lipis/time-flies">
          Source code
        </a>
      </footer>
    </div>
  );
};

export default Layout;
