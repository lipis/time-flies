import { Theme } from "@/lib/themes";
import { timerPath } from "@/lib/timer";
import { useTexts } from "@/lib/useTexts";
import { formatLocalTime } from "@/lib/utils";
import type { Texts } from "@/locales";
import { useRouter } from "next/router";
import { FormEvent, KeyboardEvent, useState } from "react";
import Icon from "./Icon";

// What the form holds so far. There's no date until there's enough for one.
export interface Draft {
  date?: Date;
  label: string;
}

interface Props {
  date?: Date;
  label?: string;
  theme: Theme;
  // Runs on every change, so that the page can count along
  onChange: (draft: Draft) => void;
  onDone?: () => void;
}

interface Fields {
  day: string;
  month: string;
  year: string;
  time: string;
  label: string;
}

const digits = (value: string) => value.replace(/\D/g, "");

// How far a key moves the day or the year, like in a number input. A real one
// would also change when the page is scrolled over it, and accept "1e3".
const STEPS: Record<string, number> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

const daysIn = (month: number, year: number) => {
  const lastDay = new Date(2000, month, 0);
  lastDay.setFullYear(year, month, 0);
  return lastDay.getDate();
};

const findError = ({ day, month, year }: Fields, { form }: Texts) => {
  if (!month) return form.noMonth;
  if (year && year.length < 4) return form.shortYear;
  if (year && Number(year) === 0) return form.yearZero;

  // Without a year, February can have 29 days, like in 2000
  const lastDay = daysIn(Number(month), Number(year || 2000));
  if (day && (Number(day) < 1 || Number(day) > lastDay)) {
    return form.lastDay(Number(month) - 1, year, lastDay);
  }
  return "";
};

// Only the month is needed. Without a day it's the 1st, and without a year it's
// the next time that date comes.
const readDraft = (fields: Fields, texts: Texts): Draft => {
  const { month, time } = fields;
  const day = fields.day || "1";
  const label = fields.label.trim();
  if (findError(fields, texts)) return { label };

  // No "Z" at the end, so it's read in the visitor's time zone
  const inYear = (year: string) =>
    new Date(
      `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${time || "00:00"}`
    );
  if (fields.year) return { date: inYear(fields.year), label };

  const now = new Date();
  let year = now.getFullYear();
  while (
    Number(day) > daysIn(Number(month), year) ||
    inYear(String(year)) <= now
  ) {
    year++;
  }
  return { date: inYear(String(year)), label };
};

// Typing a year beats scrolling a calendar back to it, which is what you'd do
// for a birthday. The calendar is still there for dates that are close.
const TimerForm = ({ date, label = "", theme, onChange, onDone }: Props) => {
  const router = useRouter();
  const texts = useTexts();
  const [fields, setFields] = useState<Fields>({
    day: date ? String(date.getDate()) : "",
    month: date ? String(date.getMonth() + 1) : "",
    year: date ? String(date.getFullYear()).padStart(4, "0") : "",
    time: date ? formatLocalTime(date) : "00:00",
    label,
  });
  const [hasTime, setHasTime] = useState(fields.time !== "00:00");
  const [showError, setShowError] = useState(false);
  // The date that the fields add up to, to show the parts that were left out
  const [result, setResult] = useState(date);
  const error = showError && findError(fields, texts);

  const change = (changes: Partial<Fields>) => {
    const next = { ...fields, ...changes };
    setFields(next);
    // Halfway through typing is not a mistake, but February 31 is
    const isTyping =
      !next.month ||
      Number(next.day || 1) === 0 ||
      (next.year !== "" && next.year.length < 4);
    setShowError(!isTyping);
    const draft = readDraft(next, texts);
    setResult(draft.date);
    onChange(draft);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const draft = readDraft(fields, texts);
    setShowError(true);
    if (!draft.date) return;

    router.push(timerPath(draft.date, draft.label, theme));
    onDone?.();
  };

  const step = (event: KeyboardEvent, name: "day" | "year") => {
    const by = STEPS[event.key];
    if (!by) return;
    event.preventDefault();

    // An empty field starts from what it stands for now
    const start = result ?? new Date();
    if (name === "year") {
      const isWhole = fields.year.length === 4;
      const year = isWhole ? Number(fields.year) + by : start.getFullYear();
      change({ year: String(Math.min(9999, Math.max(1, year))).padStart(4, "0") });
      return;
    }
    // After the last day of the month comes the first
    const { month, year } = fields;
    const lastDay = month ? daysIn(Number(month), Number(year) || 2000) : 31;
    const day = Number(fields.day) ? Number(fields.day) + by : start.getDate();
    change({ day: String(((day - 1 + lastDay * 2) % lastDay) + 1) });
  };

  const pick = (value: string) => {
    if (!value) return;
    const [year, month, day] = value.split("-");
    change({ year, month: String(Number(month)), day: String(Number(day)) });
  };

  return (
    <form
      onSubmit={submit}
      className="mt-6 flex flex-col gap-4 text-sm text-muted print:hidden"
      noValidate
    >
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <fieldset
          className="grid w-full grid-cols-[4rem_1fr_5.5rem] gap-2 sm:w-auto sm:grid-cols-[4rem_10rem_5.5rem]"
          aria-describedby={error ? "date-error" : undefined}
        >
          <legend className="sr-only">{texts.form.date}</legend>
          <label>
            {texts.form.day}
            <input
              className="field"
              name="day"
              value={fields.day}
              onChange={(e) => change({ day: digits(e.target.value) })}
              onKeyDown={(e) => step(e, "day")}
              role="spinbutton"
              aria-valuenow={fields.day ? Number(fields.day) : undefined}
              aria-valuemin={1}
              aria-valuemax={31}
              inputMode="numeric"
              maxLength={2}
              placeholder={result ? "1" : "8"}
              autoComplete="off"
            />
          </label>
          <label>
            {texts.form.month}
            <span className="relative block text-ink">
              <select
                className={`field pr-9 ${fields.month ? "" : "text-muted/60"}`}
                name="month"
                value={fields.month}
                onChange={(e) => change({ month: e.target.value })}
              >
                <option value="" disabled>
                  {texts.form.month}
                </option>
                {texts.months.map((name, i) => (
                  <option key={name} value={i + 1} className="text-ink">
                    {name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
                <Icon name="down" />
              </span>
            </span>
          </label>
          <label>
            {texts.form.year}
            <input
              className="field"
              name="year"
              value={fields.year}
              onChange={(e) => change({ year: digits(e.target.value) })}
              onKeyDown={(e) => step(e, "year")}
              role="spinbutton"
              aria-valuenow={fields.year ? Number(fields.year) : undefined}
              aria-valuemin={1}
              aria-valuemax={9999}
              inputMode="numeric"
              maxLength={4}
              placeholder={result ? String(result.getFullYear()) : "1982"}
              autoComplete="off"
            />
          </label>
        </fieldset>

        <div className="flex flex-wrap items-end gap-2">
          {hasTime && (
            <label>
              {texts.form.time}
              <input
                className="field w-36"
                type="time"
                name="time"
                value={fields.time}
                onChange={(e) => change({ time: e.target.value })}
              />
            </label>
          )}
          {/* The real date input is on top, invisible, so that a tap opens it */}
          <span className="chip relative h-12 focus-within:border-accent">
            <Icon name="calendar" />
            {texts.form.calendar}
            <input
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              type="date"
              aria-label={texts.form.pickDate}
              min="0001-01-02"
              max="9999-12-30"
              onChange={(e) => pick(e.target.value)}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {
                  // Older browsers open it by themselves, or let you type
                }
              }}
            />
          </span>
          {!hasTime && (
            <button
              type="button"
              className="chip h-12"
              onClick={() => setHasTime(true)}
            >
              <Icon name="clock" />
              {texts.form.addTime}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p id="date-error" className="text-base text-accent" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-2">
        <label className="grow">
          {texts.form.label}
          <input
            className="field"
            name="label"
            value={fields.label}
            onChange={(e) => change({ label: e.target.value })}
            placeholder={texts.form.labelExample}
            maxLength={100}
            autoComplete="off"
          />
        </label>
        <button className="button">
          {date ? texts.form.save : texts.form.create}
        </button>
      </div>
    </form>
  );
};

export default TimerForm;
