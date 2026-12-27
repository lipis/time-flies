import type { Texts, Unit } from "@/locales";
import { isTheme, Theme } from "./themes";
import { formatUTCTime, utcDate } from "./utils";

export const SITE_URL = "https://time-flies.lipis.dev";

const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
export const YEAR = 365.25 * DAY;
const MONTH = YEAR / 12;

// Slower units get more decimals, so that every row keeps moving
export const UNITS: { name: Unit; ms: number; decimals: number }[] = [
  { name: "seconds", ms: SECOND, decimals: 2 },
  { name: "minutes", ms: MINUTE, decimals: 3 },
  { name: "hours", ms: HOUR, decimals: 4 },
  { name: "days", ms: DAY, decimals: 5 },
  { name: "weeks", ms: WEEK, decimals: 6 },
  { name: "months", ms: MONTH, decimals: 7 },
  { name: "years", ms: YEAR, decimals: 8 },
];

type Query = Record<string, string | string[] | undefined>;

// Repeated params (e.g. ?utc=10:00&utc=11:00) arrive as arrays
const first = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

export const parseTimer = (query: Query, now: Date) => {
  const d = first(query.d);
  const utc = first(query.utc);
  const label = first(query.l)?.trim() ?? "";
  const t = first(query.t)?.toLowerCase();
  const theme: Theme = isTheme(t) ? t : "classic";

  let date = new Date(now);
  let isSet = false;

  if (d) {
    const timestamp = Date.parse(d);
    if (!isNaN(timestamp)) {
      date = new Date(timestamp);
      isSet = true;
    }
  }

  if (utc) {
    const [hours, minutes] = utc.split(":").map((n) => parseInt(n, 10));
    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
      date.setUTCHours(hours, minutes, 0, 0);
      isSet = true;
    }
  }

  return { date, label, theme, isSet };
};

export const homePath = (theme: Theme) =>
  theme === "classic" ? "/" : `/?t=${theme}`;

export const timerPath = (
  date: Date,
  label = "",
  theme: Theme = "classic"
) => {
  const d = date.toISOString().slice(0, 10);
  const l = label && `&l=${encodeURIComponent(label)}`;
  const t = theme === "classic" ? "" : `&t=${theme}`;
  return `/?d=${d}&utc=${formatUTCTime(date)}${l}${t}`;
};

// For link previews, where nobody's time zone is known. New Year in Athens is
// still December 31 in UTC, so the date alone would look wrong.
export const describeTimer = (date: Date, now: Date, texts: Texts) => {
  const time = formatUTCTime(date);
  const day = texts.formatDateAfter(utcDate(date));
  return `${date > now ? texts.until : texts.since} ${
    time === "00:00" ? day : `${texts.addTime(day, time)} UTC`
  }`;
};

export interface Milestone {
  title: string;
  date: Date;
}

// The next round number in each exact unit, soonest first: 16,239 days makes
// 17,000 days the next one. Months and years are averages, so they are left out.
export const nextMilestones = (
  date: Date,
  now: Date,
  texts: Texts
): Milestone[] => {
  const elapsed = now.getTime() - date.getTime();
  if (elapsed < 0) return [];

  return UNITS.slice(0, 5)
    .map(({ name, ms }) => {
      const value = elapsed / ms;
      const digits = Math.floor(value).toString().length;
      const step = Math.max(10, 10 ** (digits - 2));
      const next = (Math.floor(value / step) + 1) * step;
      return {
        title: `${next.toLocaleString(texts.numbers)} ${texts.units[name].many}`,
        date: new Date(date.getTime() + next * ms),
      };
    })
    .filter((milestone) => milestone.date.getUTCFullYear() <= 9999)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
};
