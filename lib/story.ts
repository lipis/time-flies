import { MARK_PATH } from "@/components/Mark";
import type { Texts, Unit } from "@/locales";
import { scene, terminalWindow } from "./art";
import { PALETTES, Theme } from "./themes";
import { UNITS } from "./timer";
import {
  formatISODate,
  formatLocalTime,
  formatMoment,
  formatNumber,
  localDate,
} from "./utils";

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

// Instagram covers the top and bottom of a story with its own controls
const SAFE_TOP = 250;
const SAFE_BOTTOM = 1580;
const MARGIN = 84;
const TEXT_WIDTH = STORY_WIDTH - 2 * MARGIN;

export interface Story {
  date: Date;
  label: string;
  moment: Date;
  // One of the units, for a big number, or all of them alike
  unit: Unit | "all";
  theme: Theme;
  texts: Texts;
}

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

// Canvas has no "tabular-nums", so give every digit the width of the widest one.
// Returns the width; only measures when there is no position to draw at.
const drawDigits = (
  ctx: CanvasRenderingContext2D,
  text: string,
  position?: { x: number; y: number }
) => {
  const measure = (character: string) => ctx.measureText(character).width;
  const digitWidth = Math.max(...Array.from("0123456789", measure));
  // A bit closer together, like "tracking-tight" on the page
  const tracking = digitWidth * 0.08;

  let width = 0;
  for (const character of text) {
    const own = measure(character);
    const cell = /\d/.test(character) ? digitWidth : own;
    if (position) {
      const x = position.x + width + (cell - own) / 2;
      ctx.fillText(character, x, position.y);
    }
    width += cell - tracking;
  }
  return width;
};

// The theme's picture. Classic has none, and a story without one is still fine.
const loadScene = async (theme: Theme, direction: "since" | "until") => {
  const source = scene(theme, direction, STORY_WIDTH, STORY_HEIGHT);
  if (!source) return null;
  const image = new Image();
  image.src = source;
  return image.decode().then(
    () => image,
    () => null
  );
};

export const drawStory = async (
  ctx: CanvasRenderingContext2D,
  fontFamily: string,
  { date, label, moment, unit, theme, texts }: Story
) => {
  const direction = date > moment ? "until" : "since";
  const palette = PALETTES[theme];
  const { paper, ink, muted } = palette;
  const accent = palette[direction];
  const picture = await loadScene(theme, direction);
  const diff = Math.abs(moment.getTime() - date.getTime());
  const main = UNITS.find((u) => u.name === unit);
  const font = (weight: number, size: number) => {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
  };
  // Smaller only when the line is too long, which depends on the language
  const fit = (weight: number, size: number, text: string) => {
    font(weight, size);
    return size * Math.min(1, TEXT_WIDTH / ctx.measureText(text).width);
  };

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const middle = STORY_WIDTH / 2;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  if (picture) {
    ctx.drawImage(picture, 0, 0, STORY_WIDTH, STORY_HEIGHT);
  } else {
    const glow = ctx.createRadialGradient(middle, 1180, 0, middle, 1180, 1150);
    glow.addColorStop(0, `${accent}4d`);
    glow.addColorStop(0.5, `${accent}1a`);
    glow.addColorStop(1, `${accent}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  }

  let y = SAFE_TOP + 34;
  if (theme === "terminal") {
    // The address is the window's title, and a command takes its place
    const { y: top, bar } = terminalWindow(STORY_WIDTH, STORY_HEIGHT);
    ctx.fillStyle = ink;
    font(600, 32);
    ctx.textAlign = "center";
    ctx.fillText("time-flies.lipis.dev", middle, top + bar / 2 + 11);
    ctx.textAlign = "left";
    font(500, 36);
    let x = MARGIN;
    for (const [text, color] of [
      ["~", "#8db4e2"],
      ["$ ", ink],
      [`time-flies --${direction} ${formatISODate(date)}`, ink],
    ]) {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width;
    }
  } else {
    ctx.save();
    ctx.translate(MARGIN - 2, y - 38);
    ctx.scale(1.6, 1.6);
    ctx.fillStyle = accent;
    ctx.fill(new Path2D(MARK_PATH), "evenodd");
    ctx.restore();
    ctx.fillStyle = ink;
    font(600, 36);
    ctx.fillText("time-flies.lipis.dev", MARGIN + 66, y);
  }

  let titleSize = 84;
  font(700, titleSize);
  let title = wrap(ctx, label || texts.home.untitled, 2);
  if (title.some((line) => line.endsWith("…"))) {
    titleSize = 62;
    font(700, titleSize);
    title = wrap(ctx, label || texts.home.untitled, 2);
  }
  y += 120;
  title.forEach((line, i) => {
    if (i > 0) y += titleSize * 1.1;
    ctx.fillText(line, MARGIN, y);
  });

  const day = texts.formatDateAfter(localDate(date));
  if (main) {
    const count = Math.floor(diff / main.ms);
    const number = count.toLocaleString(texts.numbers);
    font(700, 100);
    const size = Math.min(
      300,
      (TEXT_WIDTH / ctx.measureText(number).width) * 100
    );
    y += 50 + size * 0.74;
    ctx.fillStyle = accent;
    font(700, size);
    // Large digits have some space on their left, so pull them to the margin
    ctx.fillText(number, MARGIN - size * 0.04, y);

    // Clear of the commas, which hang below the line
    y += 52 + size * 0.17;
    ctx.fillStyle = ink;
    const name = texts.units[main.name][count === 1 ? "one" : "many"];
    const line = `${name} ${texts[direction].toLowerCase()} ${day}`;
    font(500, fit(500, 46, line));
    ctx.fillText(line, MARGIN, y);
  } else {
    y += 82;
    const word = `${texts[direction]} `;
    const line = texts.addTime(day, formatLocalTime(date));
    const lineSize = fit(700, 46, word + line);
    ctx.fillStyle = accent;
    font(700, lineSize);
    ctx.fillText(word, MARGIN, y);
    const wordWidth = ctx.measureText(word).width;
    ctx.fillStyle = ink;
    font(500, lineSize);
    ctx.fillText(line, MARGIN + wordWidth, y);
  }

  // The rest of the units, or all of them, lined up on the decimal point
  const rows = UNITS.map(({ name, ms, decimals }, i) => ({
    name: texts.units[name].many,
    isMain: name === unit,
    isZero: diff < ms,
    ...formatNumber(diff / ms, decimals, texts),
    color: palette.ramp[direction][i],
  })).filter((row) => !row.isMain);

  const labelSize = main ? 32 : 36;
  const wholeFont = (size: number) => font(700, size);
  const decimalFont = (size: number) => font(500, size * 0.58);

  // As large as the height allows, unless a long number needs the width
  const top = y + 56;
  const rowHeight = Math.min(150, (SAFE_BOTTOM - 70 - top) / rows.length);
  decimalFont(100);
  const decimalWidth = Math.max(...rows.map((r) => drawDigits(ctx, r.decimal)));
  const widest = Math.max(
    ...rows.map((row) => {
      font(500, labelSize);
      const room = TEXT_WIDTH - ctx.measureText(row.name).width - 28;
      wholeFont(100);
      return (drawDigits(ctx, row.whole) + decimalWidth) / room;
    })
  );
  const size = Math.min(rowHeight * 0.62, 100 / widest);
  const pointX = STORY_WIDTH - MARGIN - (decimalWidth * size) / 100;

  rows.forEach((row, i) => {
    const bottom = top + (i + 1) * rowHeight;
    const baseline = bottom - rowHeight * 0.27;

    ctx.fillStyle = palette.line;
    ctx.fillRect(MARGIN, bottom, TEXT_WIDTH, 2);

    ctx.fillStyle = muted;
    font(500, labelSize);
    ctx.fillText(row.name, MARGIN, baseline);

    ctx.globalAlpha = row.isZero ? 0.55 : 1;
    ctx.fillStyle = row.color;
    wholeFont(size);
    const x = pointX - drawDigits(ctx, row.whole);
    drawDigits(ctx, row.whole, { x, y: baseline });
    ctx.fillStyle = muted;
    decimalFont(size);
    drawDigits(ctx, row.decimal, { x: pointX, y: baseline });
    ctx.globalAlpha = 1;
  });

  ctx.fillStyle = muted;
  font(500, 32);
  ctx.fillText(
    texts.story.captured(formatMoment(moment, texts)),
    MARGIN,
    SAFE_BOTTOM
  );
};
