import { Commissioner } from "next/font/google";
import Link from "next/link";
import Mark from "./Mark";

// Labels can be Greek, so both alphabets come from the same typeface
const commissioner = Commissioner({
  subsets: ["latin", "greek"],
  variable: "--font-commissioner",
});

interface Props {
  children: React.ReactNode;
  direction?: "since" | "until";
}

const Layout = ({ children, direction = "since" }: Props) => {
  return (
    <div
      className={`${commissioner.variable} flex min-h-dvh flex-col font-sans`}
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
