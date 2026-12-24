import { UNITS } from "./timer";
import { formatLocalDate, formatLocalTime } from "./utils";

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

// Instagram covers the top and bottom of a story with its own controls
const SAFE_TOP = 250;
const SAFE_BOTTOM = 1580;
const MARGIN = 84;
const TEXT_WIDTH = STORY_WIDTH - 2 * MARGIN;

const PAPER = "#0b131b";
const INK = "#e8eff5";
const MUTED = "#8fa2b4";

// From the outer ring to the inner one: a sunset when time has passed, a cold
// morning when it is still to come
const RINGS = {
  since: ["#ffd48a", "#ffbb78", "#ffa268", "#ff8a5c", "#f96f64", "#ec5672", "#d9437f"],
  until: ["#b4f3df", "#8fe4e6", "#74d6ea", "#5fc9ea", "#5aaeef", "#5b93f5", "#6479fb"],
};
const ACCENT = { since: "#ff8a5c", until: "#5fc9ea" };

const RING_WIDTH = 0.072;
const RING_STEP = 0.1;
// The rings stop at nine o'clock, which leaves the last quarter for their names
const SWEEP = Math.PI * 1.5;

export interface Story {
  date: Date;
  label: string;
  moment: Date;
  unit: string;
}

// The biggest everyday unit that has something to show
export const defaultStoryUnit = (date: Date, moment: Date) => {
  const diff = Math.abs(moment.getTime() - date.getTime());
  const candidates = UNITS.slice(0, 4).reverse();
  return (candidates.find(({ ms }) => diff >= ms) ?? UNITS[0]).label;
};

const wrap = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxLines: number
) => {
  const fits = (line: string) => ctx.measureText(line).width <= TEXT_WIDTH;
  const shorten = (line: string) => {
    if (fits(line)) return line;
    const letters = Array.from(line);
    while (letters.length > 1 && !fits(`${letters.join("")}…`)) letters.pop();
    return `${letters.join("").trimEnd()}…`;
  };

  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (!line || fits(longer) || lines.length === maxLines - 1) {
      line = longer;
    } else {
      lines.push(line);
      line = word;
    }
  }
  return [...lines, line].map(shorten);
};

export const drawStory = (
  ctx: CanvasRenderingContext2D,
  fontFamily: string,
  { date, label, moment, unit }: Story
) => {
  const direction = date > moment ? "until" : "since";
  const accent = ACCENT[direction];
  const diff = Math.abs(moment.getTime() - date.getTime());
  const font = (weight: number, size: number) => {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
  };

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Work out the text first: the dial gets the height that's left
  let titleSize = 84;
  font(700, titleSize);
  let title = wrap(ctx, label || "Time flies", 2);
  if (title.some((line) => line.endsWith("…"))) {
    titleSize = 62;
    font(700, titleSize);
    title = wrap(ctx, label, 2);
  }
  const titleStep = titleSize * 1.1;

  const { ms } = UNITS.find((u) => u.label === unit) ?? UNITS[0];
  const count = Math.floor(diff / ms);
  const number = count.toLocaleString("en-US");
  font(700, 100);
  const numberSize = Math.min(
    300,
    (TEXT_WIDTH / ctx.measureText(number).width) * 100
  );

  const brandY = SAFE_TOP + 34;
  const titleY = brandY + 120;
  const numberY = titleY + (title.length - 1) * titleStep + 50 + numberSize * 0.74;
  // Clear of the commas, which hang below the line
  const captionY = numberY + 52 + numberSize * 0.17;
  const dialTop = captionY + 58;
  const radius = Math.min(400, (SAFE_BOTTOM - dialTop) / 2);
  const x = STORY_WIDTH / 2;
  const y = (dialTop + SAFE_BOTTOM) / 2;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 1150);
  glow.addColorStop(0, `${accent}4d`);
  glow.addColorStop(0.5, `${accent}1a`);
  glow.addColorStop(1, `${accent}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  // The same mark as in components/Mark.tsx
  ctx.save();
  ctx.translate(MARGIN - 3, brandY - 35);
  ctx.scale(1.5, 1.5);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke(
    new Path2D(
      "M13 5.2A11 11 0 1 1 13 26.8M18 10v6.5l4 2.5M2 10.5h7M4 16h5M2 21.5h7"
    )
  );
  ctx.restore();
  ctx.fillStyle = INK;
  font(600, 36);
  ctx.fillText("time-flies.lipis.dev", MARGIN + 62, brandY);

  font(700, titleSize);
  title.forEach((line, i) =>
    ctx.fillText(line, MARGIN, titleY + i * titleStep)
  );

  ctx.fillStyle = accent;
  font(700, numberSize);
  // Large digits have some space on their left, so pull them to the margin
  ctx.fillText(number, MARGIN - numberSize * 0.04, numberY);

  ctx.fillStyle = INK;
  font(500, 46);
  const unitName = count === 1 ? unit.slice(0, -1) : unit;
  ctx.fillText(
    `${unitName} ${direction} ${formatLocalDate(date)}`,
    MARGIN,
    captionY
  );

  const start = -Math.PI / 2;
  ctx.lineWidth = radius * RING_WIDTH;
  UNITS.forEach((ring, i) => {
    const r = radius * (1 - RING_WIDTH / 2 - i * RING_STEP);
    const fraction = (diff / ring.ms) % 1;

    ctx.strokeStyle = "rgba(232, 239, 245, 0.09)";
    ctx.beginPath();
    ctx.arc(x, y, r, start, start + SWEEP);
    ctx.stroke();

    ctx.strokeStyle = RINGS[direction][i];
    ctx.beginPath();
    ctx.arc(x, y, r, start, start + SWEEP * fraction);
    ctx.stroke();

    ctx.fillStyle = ring.label === unit ? INK : MUTED;
    font(ring.label === unit ? 700 : 500, radius * 0.064);
    ctx.textAlign = "right";
    ctx.fillText(ring.label, x - radius * 0.075, y - r + radius * 0.021);
  });

  // When the snapshot was taken
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  font(700, radius * 0.17);
  ctx.fillText(formatLocalTime(moment), x, y + radius * 0.045);
  ctx.fillStyle = MUTED;
  font(500, radius * 0.06);
  ctx.fillText(formatLocalDate(moment), x, y + radius * 0.145);
};
