import { DAY, HOUR, MINUTE, YEAR } from "./timer";

export interface Suggestion {
  label: string;
  date: Date;
}

const FRIDAY = 5;

// Orthodox Easter, by Meeus's Julian algorithm. The 13 days between the two
// calendars are right from 1900 to 2099.
const greekEaster = (year: number) => {
  const d = (19 * (year % 19) + 15) % 30;
  const e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7;
  const n = d + e + 114;
  return { month: Math.floor(n / 31) - 1, day: (n % 31) + 1 + 13 };
};

// The server doesn't know the visitor's time zone, so it works in UTC
export const getSuggestions = (now: Date, isLocal: boolean) => {
  const at = (year: number, month: number, day: number, hours = 0) =>
    isLocal
      ? new Date(year, month, day, hours)
      : new Date(Date.UTC(year, month, day, hours));

  const year = isLocal ? now.getFullYear() : now.getUTCFullYear();
  const month = isLocal ? now.getMonth() : now.getUTCMonth();
  const day = isLocal ? now.getDate() : now.getUTCDate();
  const weekday = isLocal ? now.getDay() : now.getUTCDay();
  const isAhead = ({ date }: Suggestion) => date > now;

  const friday = at(year, month, day + FRIDAY - weekday, 18);
  const isWeekend = weekday === 0 || friday <= now;
  const week: Suggestion = isWeekend
    ? {
        label: "Monday morning",
        date: at(year, month, day + ((8 - weekday) % 7), 9),
      }
    : { label: "The weekend", date: friday };

  const fridays13 = Array.from({ length: 15 }, (_, i) => month + i)
    .filter((m) => new Date(Date.UTC(year, m, 13)).getUTCDay() === FRIDAY)
    .map((m) => ({ label: "Friday the 13th", date: at(year, m, 13) }));

  const holidays = [year, year + 1]
    .flatMap((y): Suggestion[] => {
      const easter = greekEaster(y);
      return [
        { label: `New Year ${y}`, date: at(y, 0, 1) },
        { label: "Valentine's Day", date: at(y, 1, 14) },
        { label: "Pi Day", date: at(y, 2, 14) },
        { label: "Greek Easter", date: at(y, easter.month, easter.day) },
        { label: "Star Wars Day", date: at(y, 4, 4) },
        { label: "Halloween", date: at(y, 9, 31) },
        { label: "Christmas", date: at(y, 11, 25) },
      ];
    })
    .concat(fridays13)
    .filter(isAhead)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const future = [
    { label: "Total solar eclipse", date: new Date("2027-08-02T10:07Z") },
    { label: "Los Angeles Olympics", date: at(2028, 6, 14) },
    { label: "Asteroid Apophis flyby", date: new Date("2029-04-13T21:46Z") },
    { label: "Year 2038 bug", date: new Date("2038-01-19T03:14Z") },
    { label: "Halley's Comet", date: at(2061, 6, 28) },
  ].filter(isAhead);

  const past = [
    { label: "Moon landing", date: new Date("1969-07-20T20:17Z") },
    // The final whistle, about 1 hour 50 minutes after the 18:45 kick-off
    { label: "Greece wins Euro 2004", date: new Date("2004-07-04T20:35Z") },
    { label: "ChatGPT", date: at(2022, 10, 30) },
    { label: "Fall of the Berlin Wall", date: at(1989, 10, 9) },
    { label: "First YouTube video", date: new Date("2005-04-24T03:31Z") },
    { label: "Voyager 1 launch", date: new Date("1977-09-05T12:56Z") },
    { label: "First iPhone", date: at(2007, 0, 9) },
    { label: "Unix time zero", date: new Date("1970-01-01T00:00Z") },
    { label: "Perseverance on Mars", date: new Date("2021-02-18T20:55Z") },
  ];

  // Something new every day, and the same for the server and the browser
  const today = Math.floor(now.getTime() / DAY);
  const rotate = (list: Suggestion[], count: number) =>
    Array.from(
      { length: Math.min(count, list.length) },
      (_, i) => list[(today * count + i) % list.length]
    ).sort((a, b) => b.date.getTime() - a.date.getTime());

  return {
    comingUp: [week, ...holidays.slice(0, 2)]
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .concat(rotate(future, 1)),
    lookingBack: rotate(past, 4),
  };
};

// "in 7 days" or "57 years ago", in the biggest unit that has at least two
export const describeDistance = (date: Date, now: Date) => {
  const diff = Math.abs(date.getTime() - now.getTime());
  const [ms, unit] =
    [
      [YEAR, "years"] as const,
      [DAY, "days"] as const,
      [HOUR, "hours"] as const,
    ].find(([ms]) => diff >= 2 * ms) ?? ([MINUTE, "minutes"] as const);
  const value = Math.floor(diff / ms);
  const text =
    value < 1 ? "a moment" : value === 1 ? `1 ${unit.slice(0, -1)}` : `${value} ${unit}`;
  return date > now ? `in ${text}` : `${text} ago`;
};
