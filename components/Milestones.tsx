import { Theme } from "@/lib/themes";
import { nextMilestones, timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { formatLocalDate } from "@/lib/utils";
import Link from "next/link";

interface Props {
  date: Date;
  label?: string;
  now: Date;
  theme: Theme;
}

const Milestones = ({ date, label, now, theme }: Props) => {
  // The dates are in the visitor's time zone
  const hydrated = useHydrated();
  const milestones = hydrated ? nextMilestones(date, now).slice(0, 4) : [];
  if (milestones.length === 0) return null;

  return (
    <section className="mt-14 break-inside-avoid print:mt-10">
      <h2 className="text-xl font-semibold">Coming up</h2>
      <ul className="mt-3">
        {milestones.map((milestone) => (
          <li key={milestone.title}>
            <Link
              className="group flex flex-wrap justify-between gap-x-6 py-2 tabular-nums"
              href={timerPath(
                milestone.date,
                label ? `${label}: ${milestone.title}` : milestone.title,
                theme
              )}
            >
              <span className="underline decoration-line decoration-2 underline-offset-4 group-hover:decoration-accent">
                {milestone.title}
              </span>
              <span className="text-muted">
                {formatLocalDate(milestone.date)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Milestones;
