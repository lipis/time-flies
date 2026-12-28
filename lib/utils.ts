import type { CalendarDate } from "@/locales/en";
import type { Texts } from "@/locales";

const leadingZero = (n: number) => String(n).padStart(2, "0");

export const localDate = (date: Date): CalendarDate => ({
  day: date.getDate(),
  month: date.getMonth(),
  year: date.getFullYear(),
});

export const utcDate = (date: Date): CalendarDate => ({
  day: date.getUTCDate(),
  month: date.getUTCMonth(),
  year: date.getUTCFullYear(),
});

// Like 2027-03-01, for the command in the Terminal theme
export const formatISODate = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    leadingZero(date.getMonth() + 1),
    leadingZero(date.getDate()),
  ].join("-");

export const formatUTCTime = (date: Date) =>
  `${leadingZero(date.getUTCHours())}:${leadingZero(date.getUTCMinutes())}`;

export const formatLocalTime = (date: Date) =>
  `${leadingZero(date.getHours())}:${leadingZero(date.getMinutes())}`;

// Like "July 8, 1982 at 13:00", in the visitor's time zone
export const formatMoment = (date: Date, texts: Texts) =>
  texts.addTime(texts.formatDate(localDate(date)), formatLocalTime(date));

// The two sides of the decimal point. The decimals are cut and not rounded, so
// that .999 doesn't show as .00 before the whole number changes.
export const formatNumber = (value: number, decimals: number, texts: Texts) => {
  const integer = Math.floor(value);
  const rest = Math.floor((value - integer) * 10 ** decimals);
  return {
    whole: integer.toLocaleString(texts.numbers),
    decimal: `${texts.point}${String(rest).padStart(decimals, "0")}`,
  };
};
