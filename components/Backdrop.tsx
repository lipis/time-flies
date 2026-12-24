import { BOAT, confetti, ROCKET, SEA, stars, wave } from "@/lib/art";
import { Direction, Theme } from "@/lib/themes";
import { CSSProperties } from "react";
import Rain from "./Rain";

const CONFETTI = confetti(44);
const STARS = stars(70);
const WAVE_LENGTHS = [420, 520, 640];

const LaunchDay = ({ direction }: { direction: Direction }) => (
  <>
    {STARS.map(({ x, y, size, glow }, i) => (
      <span
        key={i}
        className="star"
        style={{
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: size * 3,
          height: size * 3,
          opacity: glow,
          animationDelay: `${-x * 6}s`,
        }}
      />
    ))}
    <div className="launch-glow" />
    {direction === "until" ? (
      <svg
        className="rocket"
        viewBox="0 0 60 130"
        dangerouslySetInnerHTML={{ __html: ROCKET }}
      />
    ) : (
      CONFETTI.map(({ x, y, turn, color, isRound, pace }, i) => {
        const seconds = 9 + pace * 9;
        return (
          <span
            key={i}
            className="confetti"
            style={
              {
                left: `${x * 100}%`,
                background: color,
                borderRadius: isRound ? "50%" : 2,
                height: isRound ? 10 : 15,
                animationDuration: `${seconds}s`,
                // Already on their way when the page opens
                animationDelay: `${-y * seconds}s`,
                "--y": `${y * 100}lvh`,
                "--turn": `${turn}deg`,
              } as CSSProperties
            }
          />
        );
      })
    )}
  </>
);

const Seaside = () => (
  <>
    <div className="sun" />
    {SEA.map((color, i) => (
      <div key={color} className="wave" style={{ bottom: `${-i * 2}rem` }}>
        {i === 1 && (
          <svg
            className="boat"
            viewBox="0 0 100 90"
            dangerouslySetInnerHTML={{ __html: BOAT }}
          />
        )}
        <svg
          className="swell"
          width="4000"
          height="180"
          style={
            {
              "--length": `${WAVE_LENGTHS[i]}px`,
              animationDuration: `${16 - i * 4}s`,
            } as CSSProperties
          }
        >
          <path fill={color} d={wave(4000, 180, WAVE_LENGTHS[i], 9)} />
        </svg>
      </div>
    ))}
  </>
);

interface Props {
  theme: Theme;
  direction: Direction;
}

// Behind the page, and only for the eyes. themes.css has the movement.
const Backdrop = ({ theme, direction }: Props) => {
  if (theme === "classic") return null;

  return (
    <div className="backdrop" aria-hidden="true">
      {theme === "matrix" && <Rain />}
      {theme === "launch" && <LaunchDay direction={direction} />}
      {theme === "summer" && <Seaside />}
    </div>
  );
};

export default Backdrop;
