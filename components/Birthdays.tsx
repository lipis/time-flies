import { timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { formatShortDate } from "@/lib/utils";
import Link from "next/link";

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

const Birthdays = ({ people }: Props) => {
  const hydrated = useHydrated();
  const today = new Date();

  const rows = people
    .map(({ name, date, utc }) => {
      const born = new Date(`${date}T${utc}Z`);
      return {
        name,
        utc,
        born,
        next: hydrated ? nextBirthday(born, today) : null,
      };
    })
    .sort((a, b) => a.born.getTime() - b.born.getTime());

  const soonest = Math.min(...rows.map((row) => row.next?.days ?? Infinity));

  return (
    <table className="mt-4 w-full tabular-nums">
      <thead className="text-sm text-muted">
        <tr className="border-b border-line text-left *:py-2 *:font-normal">
          <th>Name</th>
          <th>Born</th>
          <th className="hidden sm:table-cell">UTC</th>
          <th className="text-right">Turns</th>
          <th className="text-right">In</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, utc, born, next }) => (
          <tr
            key={`${name}-${born.getTime()}`}
            className="break-inside-avoid border-b border-line *:py-2.5"
          >
            <td>
              <Link
                className="font-medium underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent"
                href={timerPath(born, name)}
              >
                {name}
              </Link>
            </td>
            <td>{formatShortDate(born)}</td>
            <td className="hidden text-muted sm:table-cell">{utc}</td>
            <td className="text-right">{next?.age}</td>
            <td
              className={`text-right ${
                next?.days === soonest
                  ? "font-semibold text-accent"
                  : "text-muted"
              }`}
            >
              {next &&
                (next.days === 0
                  ? "today 🎉"
                  : `${next.days} ${next.days === 1 ? "day" : "days"}`)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default Birthdays;
