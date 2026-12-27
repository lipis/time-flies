// A date as people write it. The month starts from 0, like in JavaScript.
export interface CalendarDate {
  day: number;
  month: number;
  year: number;
}

export type Unit =
  | "seconds"
  | "minutes"
  | "hours"
  | "days"
  | "weeks"
  | "months"
  | "years";

export type Holiday =
  | "newYear"
  | "valentine"
  | "cleanMonday"
  | "piDay"
  | "greekRevolution"
  | "greekEaster"
  | "mayDay"
  | "starWars"
  | "assumption"
  | "ohiDay"
  | "halloween"
  | "christmas";

const MONTHS = [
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

const formatDate = ({ day, month, year }: CalendarDate) =>
  `${MONTHS[month]} ${day}, ${year}`;

interface UnitName {
  one: string;
  many: string;
  // For phones, when the other one doesn't fit next to a long number
  short?: string;
}

const units: Record<Unit, UnitName> = {
  seconds: { one: "second", many: "seconds" },
  minutes: { one: "minute", many: "minutes" },
  hours: { one: "hour", many: "hours" },
  days: { one: "day", many: "days" },
  weeks: { one: "week", many: "weeks" },
  months: { one: "month", many: "months" },
  years: { one: "year", many: "years" },
};

// The holidays that the readers of a language would count to
const holidays: Partial<Record<Holiday, string>> = {
  newYear: "New Year",
  valentine: "Valentine's Day",
  piDay: "Pi Day",
  greekEaster: "Greek Easter",
  starWars: "Star Wars Day",
  halloween: "Halloween",
  christmas: "Christmas",
};

export const en = {
  language: "English",
  // For the previews of shared links
  region: "en_US",
  // How numbers are written, like 1,234.56
  numbers: "en-US",
  point: ".",

  months: MONTHS,
  formatDate,
  formatShortDate: ({ day, month, year }: CalendarDate) =>
    `${MONTHS[month].slice(0, 3)} ${day}, ${year}`,
  // The date after "since" and "until", where some languages add an article
  formatDateAfter: formatDate,
  addTime: (date: string, time: string) => `${date} at ${time}`,

  since: "Since",
  until: "Until",

  units,

  distance: {
    ahead: (amount: string) => `in ${amount}`,
    ago: (amount: string) => `${amount} ago`,
    soon: "in a moment",
    justNow: "a moment ago",
  },

  home: {
    title: "Time flies. Watch it go.",
    // For timers without a label
    untitled: "Time flies",
    intro:
      "Pick any date and see how much time has passed, or how much is left. Then share the link.",
    description:
      "Pick any date and see how much time has passed, or how much is left.",
    descriptionOf: (timer: string) =>
      `${timer}, counted in seconds, minutes, hours, days, weeks, months and years.`,
    // After "since"
    opened: "you opened this page",
    edit: "Edit",
    cancel: "Cancel",
    theme: "Theme",
    milestones: "Coming up",
    countedOn: (moment: string) => `Counted on ${moment}`,
    stillCounting: "Still counting at",
  },

  // On the preview of a link to the home page
  preview: "Count from any date, or to it",

  themes: {
    classic: "Classic",
    matrix: "Matrix",
    terminal: "Terminal",
    launch: "Launch",
    summer: "Summer",
  },

  form: {
    date: "Date",
    day: "Day",
    month: "Month",
    year: "Year",
    time: "Your local time",
    calendar: "Calendar",
    pickDate: "Pick from a calendar",
    addTime: "Add time",
    label: "Label (optional)",
    labelExample: "My life so far",
    create: "Create my timer",
    save: "Save changes",
    noMonth: "Pick a month.",
    shortYear: "Type the whole year, like 1982.",
    yearZero: "Years start at 0001.",
    // The year can be empty
    lastDay: (month: number, year: string, days: number) =>
      `${`${MONTHS[month]} ${year}`.trim()} has ${days} days.`,
  },

  share: {
    copy: "Copy link",
    copied: "Copied!",
    share: "Share",
    link: "Link to this timer",
  },

  story: {
    button: "Story",
    title: "Your story",
    howToShare:
      "This exact moment, ready to post. Tap Share and pick Instagram.",
    howToSave:
      "This exact moment, ready to post. Save it and add it to your story.",
    preview: "Preview of your story",
    numbers: "Numbers to show",
    all: "all",
    save: "Save image",
    close: "Close",
    captured: (moment: string) => `Captured ${moment}`,
  },

  suggestions: {
    title: "Or try one of these",
    weekend: "The weekend",
    monday: "Monday morning",
    unlucky: { weekday: 5, label: "Friday the 13th" },
    holidays,
    eclipse: "Total solar eclipse",
    olympics: "Los Angeles Olympics",
    apophis: "Asteroid Apophis flyby",
    year2038: "Year 2038 bug",
    halley: "Halley's Comet",
    moon: "Moon landing",
    euro2004: "Greece wins Euro 2004",
    chatGPT: "ChatGPT",
    berlin: "Fall of the Berlin Wall",
    youTube: "First YouTube video",
    voyager: "Voyager 1 launch",
    iPhone: "First iPhone",
    unix: "Unix time zero",
    perseverance: "Perseverance on Mars",
  },

  birthdays: {
    kids: "Kids",
    family: "Family",
    howTo: "Click on a row to see it in your local time",
    or: "or",
    edit: "edit the list on GitHub",
    name: "Name",
    born: "Born",
    turns: "Turns",
    in: "In",
    today: "today",
  },

  languages: "Language",
  madeBy: "Made with ❤️ by",
};

export type Texts = typeof en;
