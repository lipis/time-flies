import { timerPath } from "@/lib/timer";
import { formatLocalTime, MONTHS } from "@/lib/utils";
import { useRouter } from "next/router";
import { FormEvent, useState } from "react";
import Icon from "./Icon";

interface Props {
  date?: Date;
  label?: string;
  onDone?: () => void;
}

// Typing a year beats scrolling a calendar back to it, which is what you'd do
// for a birthday. The calendar is still there for dates that are close.
const TimerForm = ({ date, label, onDone }: Props) => {
  const router = useRouter();
  const [day, setDay] = useState(date ? String(date.getDate()) : "");
  const [month, setMonth] = useState(date ? String(date.getMonth() + 1) : "");
  const [year, setYear] = useState(
    date ? String(date.getFullYear()).padStart(4, "0") : ""
  );
  const initialTime = date ? formatLocalTime(date) : "00:00";
  const [time, setTime] = useState(initialTime);
  const [hasTime, setHasTime] = useState(initialTime !== "00:00");
  const [error, setError] = useState("");

  const digits = (value: string) => value.replace(/\D/g, "");

  const findError = () => {
    if (!day || !month || !year) return "Fill in the day, month and year.";
    if (year.length < 4) return "Type the whole year, like 1982.";
    if (Number(year) === 0) return "Years start at 0001.";

    const lastDay = new Date(2000, Number(month), 0);
    lastDay.setFullYear(Number(year), Number(month), 0);
    if (Number(day) < 1 || Number(day) > lastDay.getDate()) {
      return `${MONTHS[Number(month) - 1]} ${year} has ${lastDay.getDate()} days.`;
    }
    return "";
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = findError();
    setError(message);
    if (message) return;

    // No "Z" at the end, so it's read in the visitor's time zone
    const local = new Date(
      `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${
        (hasTime && time) || "00:00"
      }`
    );
    const name = String(new FormData(event.currentTarget).get("label"));
    router.push(timerPath(local, name.trim()));
    onDone?.();
  };

  const pick = (value: string) => {
    if (!value) return;
    const [y, m, d] = value.split("-");
    setYear(y);
    setMonth(String(Number(m)));
    setDay(String(Number(d)));
    setError("");
  };

  return (
    <form
      onSubmit={submit}
      className="mt-6 flex flex-col gap-4 text-sm text-muted"
      noValidate
    >
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <fieldset
          className="grid w-full grid-cols-[4rem_1fr_5.5rem] gap-2 sm:w-auto sm:grid-cols-[4rem_10rem_5.5rem]"
          aria-describedby={error ? "date-error" : undefined}
        >
          <legend className="sr-only">Date</legend>
          <label>
            Day
            <input
              className="field"
              name="day"
              value={day}
              onChange={(e) => setDay(digits(e.target.value))}
              inputMode="numeric"
              maxLength={2}
              placeholder="8"
              autoComplete="off"
            />
          </label>
          <label>
            Month
            <span className="relative block text-ink">
              <select
                className={`field pr-9 ${month ? "" : "text-muted/60"}`}
                name="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              >
                <option value="" disabled>
                  Month
                </option>
                {MONTHS.map((name, i) => (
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
            Year
            <input
              className="field"
              name="year"
              value={year}
              onChange={(e) => setYear(digits(e.target.value))}
              inputMode="numeric"
              maxLength={4}
              placeholder="1982"
              autoComplete="off"
            />
          </label>
        </fieldset>

        <div className="flex flex-wrap items-end gap-2">
          {hasTime && (
            <label>
              Your local time
              <input
                className="field w-36"
                type="time"
                name="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
          )}
          {/* The real date input is on top, invisible, so that a tap opens it */}
          <span className="chip relative h-12 focus-within:border-accent">
            <Icon name="calendar" />
            Calendar
            <input
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              type="date"
              aria-label="Pick from a calendar"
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
              Add time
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
          Label (optional)
          <input
            className="field"
            name="label"
            defaultValue={label}
            placeholder="My life so far"
            maxLength={100}
            autoComplete="off"
          />
        </label>
        <button className="button">Show timer</button>
      </div>
    </form>
  );
};

export default TimerForm;
