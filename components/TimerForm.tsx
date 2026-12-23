import { timerPath } from "@/lib/timer";
import { formatLocalTime, localDateValue } from "@/lib/utils";
import { useRouter } from "next/router";
import { FormEvent } from "react";

interface Props {
  date?: Date;
  label?: string;
  onDone?: () => void;
}

const TimerForm = ({ date, label, onDone }: Props) => {
  const router = useRouter();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // No "Z" at the end, so it's read in the visitor's time zone
    const local = new Date(`${data.get("date")}T${data.get("time") || "00:00"}`);
    if (isNaN(local.getTime())) return;
    router.push(timerPath(local, String(data.get("label")).trim()));
    onDone?.();
  };

  return (
    <form
      onSubmit={submit}
      className="mt-6 grid grid-cols-2 items-end gap-4 text-sm text-muted sm:grid-cols-[1fr_10rem_8rem_auto]"
    >
      <label className="col-span-2 sm:col-span-1">
        Label
        <input
          className="field"
          name="label"
          defaultValue={label}
          placeholder="Summer holidays"
          maxLength={100}
          autoComplete="off"
        />
      </label>
      <label>
        Date
        <input
          className="field"
          type="date"
          name="date"
          defaultValue={date && localDateValue(date)}
          min="0001-01-02"
          max="9999-12-30"
          required
        />
      </label>
      <label>
        Your local time
        <input
          className="field"
          type="time"
          name="time"
          defaultValue={date && formatLocalTime(date)}
        />
      </label>
      <button className="button col-span-2 text-base sm:col-span-1">
        Show timer
      </button>
    </form>
  );
};

export default TimerForm;
