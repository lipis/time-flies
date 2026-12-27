import { UNITS } from "@/lib/timer";
import { useTexts } from "@/lib/useTexts";
import { formatNumber } from "@/lib/utils";
import UnitName from "./UnitName";

interface Props {
  date: Date;
  now: Date;
}

const Counter = ({ date, now }: Props) => {
  const texts = useTexts();
  const diff = Math.abs(now.getTime() - date.getTime());

  return (
    <dl className="counter mt-8 break-inside-avoid text-[clamp(1.35rem,7vw,3.25rem)]">
      {UNITS.map(({ name, ms, decimals }) => {
        const value = diff / ms;
        const { whole, decimal } = formatNumber(value, decimals, texts);

        return (
          <div
            key={name}
            className="flex items-baseline border-b border-line py-[0.16em] leading-tight"
          >
            <dt className="text-sm text-muted sm:text-base">
              <UnitName name={name} />
            </dt>
            <dd
              className="flex grow items-baseline tabular-nums"
              style={{ opacity: value >= 1 ? 1 : 0.45 + value * 0.55 }}
            >
              <span className="grow text-right font-medium tracking-tight">
                {whole}
              </span>
              <span className="w-[3.2em] text-muted">
                <span className="text-[0.58em]">{decimal}</span>
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

export default Counter;
