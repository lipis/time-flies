export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3));

const leadingZero = (n: number) => String(n).padStart(2, "0");

export const formatUTCDate = (date: Date) =>
  `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;

export const formatLocalDate = (date: Date) =>
  `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

export const formatUTCTime = (date: Date) =>
  `${leadingZero(date.getUTCHours())}:${leadingZero(date.getUTCMinutes())}`;

export const formatLocalTime = (date: Date) =>
  `${leadingZero(date.getHours())}:${leadingZero(date.getMinutes())}`;

export const formatShortDate = (date: Date) =>
  `${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
