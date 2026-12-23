import { UNITS } from "@/lib/timer";

interface Props {
  date: Date;
  now: Date;
}

const Counter = ({ date, now }: Props) => {
  const diff = Math.abs(now.getTime() - date.getTime());

  return (
    <dl className="mt-8 text-[clamp(1.35rem,7vw,3.25rem)]">
      {UNITS.map(({ label, ms, decimals }) => {
        const value = diff / ms;
        const integer = Math.floor(value);
        const fraction = value - integer;
        // Truncate, don't round: .999 must not show as .00 before the integer ticks
        const decimal = Math.floor(fraction * 10 ** decimals)
          .toString()
          .padStart(decimals, "0");

        return (
          <div
            key={label}
            className="relative flex items-baseline border-b border-line py-[0.16em] leading-tight"
          >
            <dt className="text-sm text-muted sm:text-base">{label}</dt>
            <dd
              className="flex grow items-baseline tabular-nums"
              style={{ opacity: integer > 0 ? 1 : 0.45 + fraction * 0.55 }}
            >
              <span className="grow text-right font-medium tracking-tight">
                {integer.toLocaleString("en-US")}
              </span>
              <span className="w-[3.2em] text-muted">
                <span className="text-[0.58em]">.{decimal}</span>
              </span>
            </dd>
            {/* How far along the current second, minute, hour... is */}
            <div
              className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent"
              style={{ transform: `scaleX(${fraction})` }}
              aria-hidden="true"
            />
          </div>
        );
      })}
    </dl>
  );
};

export default Counter;
