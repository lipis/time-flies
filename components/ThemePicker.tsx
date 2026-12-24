import { PALETTES, Theme, THEMES } from "@/lib/themes";

interface Props {
  theme: Theme;
  onPick: (theme: Theme) => void;
}

const ThemePicker = ({ theme, onPick }: Props) => (
  <div
    className="mt-6 flex flex-wrap items-center gap-1.5 print:hidden"
    role="group"
    aria-label="Theme"
  >
    {THEMES.map((name) => {
      const { paper, since } = PALETTES[name];
      return (
        <button
          key={name}
          type="button"
          className="chip h-9 px-3 capitalize aria-pressed:border-accent aria-pressed:text-accent"
          aria-pressed={name === theme}
          onClick={() => onPick(name)}
        >
          <span
            className="size-4 rounded-full border border-line"
            style={{
              background: `linear-gradient(135deg, ${paper} 50%, ${since} 50%)`,
            }}
          />
          {name}
        </button>
      );
    })}
  </div>
);

export default ThemePicker;
