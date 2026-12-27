import { timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { useTexts } from "@/lib/useTexts";
import { utcDate } from "@/lib/utils";
import Link from "next/link";
import { ReactNode } from "react";

interface Props {
  people: {
    name: string;
    date: string;
    utc: string;
  }[];
}

const DAY = 24 * 60 * 60 * 1000;

const nextBirthday = (born: Date, today: Date) => {
  // Whole calendar days, with the visitor's own date as today
  const start = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const inYear = (year: number) =>
    Date.UTC(year, born.getUTCMonth(), born.getUTCDate());

  let year = today.getFullYear();
  if (inYear(year) < start) year++;

  return {
    age: year - born.getUTCFullYear(),
    days: Math.round((inYear(year) - start) / DAY),
  };
};

interface CellProps {
  children: ReactNode;
  href: string;
  className?: string;
}

// Every cell has a link over it, so that the whole row is one, also for opening
// it in a new tab. Stretching a single link over a table row doesn't work in
// Safari before 2026. For keyboards and screen readers the link is the name.
const Cell = ({ children, href, className = "" }: CellProps) => (
  <td className={`relative ${className}`}>
    {children}
    <Link
      className="absolute inset-0"
      href={href}
      tabIndex={-1}
      aria-hidden="true"
    />
  </td>
);

const Birthdays = ({ people }: Props) => {
  const texts = useTexts();
  const { birthdays } = texts;
  const hydrated = useHydrated();
  const today = new Date();

  const rows = people
    .map(({ name, date, utc }) => {
      const born = new Date(`${date}T${utc}Z`);
      return {
        name,
        utc,
        born,
        href: timerPath(born, name),
        next: hydrated ? nextBirthday(born, today) : null,
      };
    })
    .sort((a, b) => a.born.getTime() - b.born.getTime());

  const soonest = Math.min(...rows.map((row) => row.next?.days ?? Infinity));

  return (
    <table className="mt-4 w-full tabular-nums max-[22.5rem]:text-sm">
      <thead className="text-sm text-muted">
        <tr className="border-b border-line text-left *:py-2 *:font-normal *:not-first:pl-1.5">
          <th>{birthdays.name}</th>
          <th>{birthdays.born}</th>
          <th className="hidden sm:table-cell">UTC</th>
          <th className="text-right">{birthdays.turns}</th>
          <th className="text-right">
            {/* On a phone the days are in the title, so that a row is one line */}
            <span className="capitalize sm:hidden">{texts.units.days.many}</span>
            <span className="hidden sm:inline">{birthdays.in}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, utc, born, href, next }) => (
          <tr
            key={`${name}-${born.getTime()}`}
            className="group break-inside-avoid border-b border-line transition-colors *:py-2.5 *:not-first:pl-1.5 hover:bg-field active:bg-field"
          >
            <td className="relative">
              <Link
                className="font-medium underline decoration-line decoration-2 underline-offset-4 group-hover:decoration-accent after:absolute after:inset-0"
                href={href}
              >
                {name}
              </Link>
            </td>
            <Cell href={href}>{texts.formatShortDate(utcDate(born))}</Cell>
            <Cell href={href} className="hidden text-muted sm:table-cell">
              {utc}
            </Cell>
            <Cell href={href} className="text-right">
              {next?.age}
            </Cell>
            <Cell
              href={href}
              className={`text-right ${
                next?.days === soonest
                  ? "font-semibold text-accent"
                  : "text-muted"
              }`}
            >
              {next &&
                (next.days === 0 ? (
                  `${birthdays.today} 🎉`
                ) : (
                  <>
                    {next.days}
                    <span className="hidden sm:inline">
                      {" "}
                      {texts.units.days[next.days === 1 ? "one" : "many"]}
                    </span>
                  </>
                ))}
            </Cell>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default Birthdays;
