import type { Texts } from "@/locales";
import type { Holiday } from "@/locales/en";
import { DAY, HOUR, MINUTE, YEAR } from "./timer";

export interface Suggestion {
  label: string;
  date: Date;
}

const FRIDAY = 5;

// Orthodox Easter, by Meeus's Julian algorithm. The 13 days between the two
// calendars are right from 1900 to 2099. The day can be after the end of the
// month or before its start, and JavaScript counts on from there.
const greekEaster = (year: number, daysAfter = 0) => {
  const d = (19 * (year % 19) + 15) % 30;
  const e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7;
  const n = d + e + 114;
  return [Math.floor(n / 31) - 1, (n % 31) + 1 + 13 + daysAfter];
};

// The month, from 0, and the day
const HOLIDAYS: Record<Holiday, (year: number) => number[]> = {
  newYear: () => [0, 1],
  valentine: () => [1, 14],
  cleanMonday: (year) => greekEaster(year, -48),
  piDay: () => [2, 14],
  greekRevolution: () => [2, 25],
  greekEaster: (year) => greekEaster(year),
  mayDay: () => [4, 1],
  starWars: () => [4, 4],
  assumption: () => [7, 15],
  ohiDay: () => [9, 28],
  halloween: () => [9, 31],
  christmas: () => [11, 25],
};

// The server doesn't know the visitor's time zone, so it works in UTC
export const getSuggestions = (
  now: Date,
  isLocal: boolean,
  { suggestions: texts }: Texts
) => {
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
        label: texts.monday,
        date: at(year, month, day + ((8 - weekday) % 7), 9),
      }
    : { label: texts.weekend, date: friday };

  const { weekday: unluckyWeekday, label: unlucky } = texts.unlucky;
  const unluckyDays = Array.from({ length: 15 }, (_, i) => month + i)
    .filter(
      (m) => new Date(Date.UTC(year, m, 13)).getUTCDay() === unluckyWeekday
    )
    .map((m) => ({ label: unlucky, date: at(year, m, 13) }));

  const holidays = [year, year + 1]
    .flatMap((y) =>
      (Object.keys(HOLIDAYS) as Holiday[]).flatMap((name): Suggestion[] => {
        const label = texts.holidays[name];
        if (!label) return [];
        const [month, day] = HOLIDAYS[name](y);
        return [
          {
            label: name === "newYear" ? `${label} ${y}` : label,
            date: at(y, month, day),
          },
        ];
      })
    )
    .concat(unluckyDays)
    .filter(isAhead)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const future = [
    { label: texts.eclipse, date: new Date("2027-08-02T10:07Z") },
    { label: texts.olympics, date: at(2028, 6, 14) },
    { label: texts.apophis, date: new Date("2029-04-13T21:46Z") },
    { label: texts.year2038, date: new Date("2038-01-19T03:14Z") },
    { label: texts.halley, date: at(2061, 6, 28) },
  ].filter(isAhead);

  const past = [
    { label: texts.moon, date: new Date("1969-07-20T20:17Z") },
    // The final whistle, about 1 hour 50 minutes after the 18:45 kick-off
    { label: texts.euro2004, date: new Date("2004-07-04T20:35Z") },
    { label: texts.chatGPT, date: at(2022, 10, 30) },
    { label: texts.berlin, date: at(1989, 10, 9) },
    { label: texts.youTube, date: new Date("2005-04-24T03:31Z") },
    { label: texts.voyager, date: new Date("1977-09-05T12:56Z") },
    { label: texts.iPhone, date: at(2007, 0, 9) },
    { label: texts.unix, date: new Date("1970-01-01T00:00Z") },
    { label: texts.perseverance, date: new Date("2021-02-18T20:55Z") },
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
export const describeDistance = (
  date: Date,
  now: Date,
  { units, distance }: Texts
) => {
  const diff = Math.abs(date.getTime() - now.getTime());
  const [ms, unit] =
    [
      [YEAR, "years"] as const,
      [DAY, "days"] as const,
      [HOUR, "hours"] as const,
    ].find(([ms]) => diff >= 2 * ms) ?? ([MINUTE, "minutes"] as const);
  const value = Math.floor(diff / ms);
  const isAhead = date > now;
  if (value < 1) return isAhead ? distance.soon : distance.justNow;
  const amount = `${value} ${units[unit][value === 1 ? "one" : "many"]}`;
  return isAhead ? distance.ahead(amount) : distance.ago(amount);
};
