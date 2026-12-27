import { describeDistance, getSuggestions } from "@/lib/suggestions";
import { Theme } from "@/lib/themes";
import { MINUTE, timerPath } from "@/lib/timer";
import { useHydrated } from "@/lib/useHydrated";
import { useTexts } from "@/lib/useTexts";
import Link from "next/link";
import { useMemo } from "react";

interface Props {
  now: Date;
  theme: Theme;
}

const Suggestions = ({ now, theme }: Props) => {
  const texts = useTexts();
  const hydrated = useHydrated();
  // The page renders many times a second, and this only changes by the minute
  const minute = Math.floor(now.getTime() / MINUTE);
  const columns = useMemo(() => {
    const time = new Date(minute * MINUTE);
    const { comingUp, lookingBack } = getSuggestions(time, hydrated, texts);
    return [comingUp, lookingBack].map((suggestions) =>
      suggestions.map(({ label, date }) => ({
        label,
        href: timerPath(date, label, theme),
        direction: date > time ? "until" : "since",
        distance: describeDistance(date, time, texts),
      }))
    );
  }, [minute, hydrated, theme, texts]);

  return (
    <section className="mt-8">
      <h2 className="text-muted">{texts.suggestions.title}</h2>
      <div className="mt-1 grid md:grid-cols-2 md:gap-x-8">
        {columns.map((suggestions, i) => (
          <ul key={i}>
            {suggestions.map(({ label, href, direction, distance }) => (
              <li key={label} data-direction={direction}>
                <Link
                  className="group flex flex-wrap justify-between gap-x-4 py-2 tabular-nums"
                  href={href}
                >
                  <span className="underline decoration-line decoration-2 underline-offset-4 group-hover:decoration-accent">
                    {label}
                  </span>
                  <span className="text-accent">{distance}</span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
};

export default Suggestions;
