import type { Direction, Theme } from "./themes";

// The pictures behind the themes, as SVG text, because three places draw them:
// the page, the story's canvas and the link preview. The class names are for the
// page, where themes.css makes them move.

// The same "random" numbers every time, so the server and the browser agree
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const round = (n: number) => Math.round(n * 100) / 100;

// Half-width katakana and a few signs, as strokes in a box of 10 by 12. Drawn by
// hand since many devices have no font for them.
export const GLYPHS = [
  "M3.5 3C3.3 6 2.5 8.5 1 10.5M6.5 3C7 6 8 8.5 9.3 10.5",
  "M2.5 2L8 3.5M2.5 5.5L8 7M2 9L8.5 11",
  "M2.5 1.5V9.5Q2.5 10.5 4 10.5H8.5M2.5 5.5L8 4",
  "M5 1V3M1.5 6V3H8.5Q8.5 8.5 4 11",
  "M2 2L4 3.2M1.5 5L3.5 6.2M2 10.5Q7.5 9 9 3",
  "M1 4.5H9M5.5 1.5V5Q5.5 9 2.5 11",
  "M2 2.5H8M1 6H9M4.5 2.5V9Q4.5 10.5 6 10.5H8.5",
  "M2 3.5H8M1 9.5H9",
  "M1 4.5H9M3 2V7M7 2V5Q7 9 3.5 11",
  "M1.5 6V2.5H8.5Q8.5 8 4 11",
  "M1.5 3L2.5 5.5M4.5 2.5L5.3 5M8.8 3Q8.5 8.5 3.5 10.8",
  "M1 4H9M6 1.5V10.8H4.5M6 4Q4.5 7.5 1.5 9.5",
  "M3 2V7M7.5 2V6Q7.5 9.5 4 11",
  "M1.5 2.5H8.5Q8 5 6 6.2M4.8 4.5Q4.8 9 2 11",
  "M1 4H9M5 1.5V11M2.8 6.5L1.3 9M7.2 6.5L8.7 9",
  "M1 3H9Q7.5 6 5 8.2M3.5 6.5L6.5 10.5",
  "M7.5 1.5Q6 8 1.5 11M2.5 4.5L8.5 9.5",
  "M2 3H8M5 3V10M1 10H9",
  "M1.5 4.2L8 3M1 7.5L9 6.2M4 1.5L6 11",
  "M4 1.5Q3 5 1 6.5M3.5 3H8.5Q8 8.5 3 11",
  "M2.5 2H7.5M1 5.2H9M5.5 5.2Q5.5 9 3 11",
  "M8.5 2H1.5L6 10.5",
  "M2 2H8L2 10H8",
  "M2 5H8M2 8H8",
  "M5 2V5M5 7V10",
];

// 60 by 130, with the flame
export const ROCKET = `
  <g class="flame">
    <path fill="#ff9440" d="M18 92C16 106 24 112 30 130C36 112 44 106 42 92Z"/>
    <path fill="#ffe08a" d="M24 92C23 100 27 104 30 116C33 104 37 100 36 92Z"/>
  </g>
  <path fill="#ff5c72" d="M13 58L2 76V96L13 86ZM47 58L58 76V96L47 86Z"/>
  <path fill="#6c66a6" d="M20 84H40L43 92H17Z"/>
  <path fill="#fff3e6" d="M30 2C44 16 47 34 47 52V84H13V52C13 34 16 16 30 2Z"/>
  <path fill="#ff5c72" d="M30 2C38 10 42.5 19 44.8 29H15.2C17.5 19 22 10 30 2Z"/>
  <path fill="#9d9aff" d="M13 72H47V79H13Z"/>
  <circle cx="30" cy="47" r="8" fill="#0d0b21" stroke="#aea8d3" stroke-width="3"/>`;

// 100 by 90
export const BOAT = `
  <path fill="#ffffff" d="M52 4V62H92C84 40 70 18 52 4Z"/>
  <path fill="#ff9f6e" d="M46 14V62H14C22 44 33 27 46 14Z"/>
  <path stroke="#0b2f4a" stroke-width="3" stroke-linecap="round" d="M49 2V68"/>
  <path fill="#0b5f80" d="M4 67H97C93 80 85 86 74 86H28C15 86 8 78 4 67Z"/>
  <path fill="#ffffff" d="M5.5 71H95.5L94 75H7.5Z"/>`;

const CONFETTI_COLORS = ["#ffd166", "#ff7d9c", "#9d9aff", "#5fe0c8", "#fff6ec"];

// Positions from 0 to 1, for any size
export const confetti = (count: number) => {
  const random = createRandom(7);
  return Array.from({ length: count }, (_, i) => ({
    // Spread evenly, then nudged, so that there are no big holes
    x: (i + random()) / count,
    y: random(),
    turn: Math.round(random() * 360),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    isRound: i % 4 === 0,
    pace: random(),
  }));
};

export const stars = (count: number) => {
  const random = createRandom(11);
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    size: 0.5 + random(),
    glow: 0.25 + random() * 0.6,
  }));
};

// A strip of sea. It repeats every "length", so moving it by that much loops.
export const wave = (
  width: number,
  height: number,
  length: number,
  swell: number
) => {
  const half = length / 2;
  const count = Math.ceil(width / length) + 2;
  return `M${-length} ${swell}q${half / 2} ${-swell * 2} ${half} 0${`t${half} 0`.repeat(
    count * 2 - 1
  )}V${height}H${-length}Z`;
};

export const SEA = ["#c5ecf0", "#a3dee6", "#80cdd9"];

const rain = (
  width: number,
  height: number,
  cell: number,
  // How bright it may be at a point, to keep it away from the text
  light: (x: number, y: number) => number
) => {
  const random = createRandom(3);
  const scale = cell / 12;
  const step = cell * 1.05;
  const rows = Math.ceil(height / cell);
  let marks = "";
  for (let x = cell * 0.1; x < width; x += step) {
    // Two drops in every column, each with a bright head and a tail above it
    for (let drop = 0; drop < 2; drop++) {
      const head = Math.floor(random() * rows * 1.3);
      const length = 7 + Math.floor(random() * 16);
      for (let i = 0; i < length; i++) {
        const y = (head - i) * cell;
        const glyph = GLYPHS[Math.floor(random() * GLYPHS.length)];
        const opacity = round((1 - i / length) * light(x / width, y / height));
        if (y < 0 || y > height || opacity < 0.03) continue;
        const color = i === 0 ? "#e2ffea" : "#2fe06c";
        marks += `<path d="${glyph}" stroke="${color}" opacity="${opacity}" transform="translate(${round(x)} ${round(y)})scale(${round(scale)})"/>`;
      }
    }
  }
  return `<g fill="none" stroke-width="1.3" stroke-linecap="round">${marks}</g>`;
};

const place = (art: string, x: number, y: number, scale: number, turn = 0) =>
  `<g transform="translate(${round(x)} ${round(y)})rotate(${turn})scale(${round(scale)})">${art}</g>`;

const sky = (width: number, height: number) => {
  const isTall = height > width;
  const radius = isTall ? 120 : 84;
  const sunX = width - radius * 1.7;
  const sunY = radius * 1.6;
  const depth = isTall ? 250 : 150;
  const waves = SEA.map((color, i) => {
    const top = height - depth + (i * depth) / 3.4;
    const length = 300 + i * 70;
    return `<path fill="${color}" transform="translate(${i * 90} ${round(top)})" d="${wave(width, height, length, isTall ? 16 : 10)}"/>`;
  });
  const boat = isTall
    ? place(BOAT, width * 0.68, height - depth - 104, 1.5)
    : place(BOAT, width * 0.76, height - depth - 86, 1.5);
  return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fdf1d3"/><stop offset=".45" stop-color="#eefafb"/><stop offset="1" stop-color="#d5f0f5"/></linearGradient>
    <radialGradient id="shine"><stop stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#sky)" d="M0 0H${width}V${height}H0Z"/>
  <circle cx="${sunX}" cy="${sunY}" r="${radius * 2.4}" fill="url(#shine)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${radius}" fill="#ffc24d"/>
  ${waves[0]}${boat}${waves[1]}${waves[2]}`;
};

const launchDay = (direction: Direction, width: number, height: number) => {
  const isTall = height > width;
  // Dim where the text is: the middle of a story, the left of a link preview
  const dim = (x: number, y: number) =>
    (isTall ? y > 0.12 && y < 0.83 : x < 0.68 && y > 0.08 && y < 0.92) ? 0.22 : 1;
  const night = stars(isTall ? 130 : 90)
    .map(
      ({ x, y, size, glow }) =>
        `<circle cx="${round(x * width)}" cy="${round(y * height)}" r="${round(size * 2)}" fill="#fff" opacity="${round(glow * dim(x, y))}"/>`
    )
    .join("");
  const glow = `<defs><radialGradient id="glow"><stop stop-color="${direction === "until" ? "#ff8a3d" : "#ff7d9c"}" stop-opacity=".5"/><stop offset="1" stop-color="#ff7d9c" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${width * (isTall ? 0.72 : 0.84)}" cy="${height}" rx="${width * 0.8}" ry="${height * 0.34}" fill="url(#glow)"/>`;

  if (direction === "since") {
    const pieces = confetti(isTall ? 110 : 90)
      .map(({ x, y, turn, color, isRound }) => {
        const piece = isRound
          ? `<circle r="8" fill="${color}"/>`
          : `<path d="M-6 -11H6V11H-6Z" fill="${color}"/>`;
        return `<g opacity="${dim(x, y)}">${place(piece, x * width, y * height, 1, turn)}</g>`;
      })
      .join("");
    return night + glow + pieces;
  }

  const scale = isTall ? 2.1 : 2.6;
  const rocketX = width * (isTall ? 0.72 : 0.84) - 30 * scale;
  const rocketY = isTall ? height - 330 : height / 2 - 65 * scale;
  return night + glow + place(ROCKET, rocketX, rocketY, scale, isTall ? 0 : 8);
};

const TERMINAL_BAR = 60;
// Where the window is, for the text that goes in it
export const terminalWindow = (width: number, height: number) => {
  const isTall = height > width;
  return isTall
    ? { x: 34, y: 150, width: width - 68, height: 1510, bar: TERMINAL_BAR }
    : { x: 40, y: 36, width: width - 80, height: height - 72, bar: TERMINAL_BAR };
};

const desktop = (width: number, height: number) => {
  const box = terminalWindow(width, height);
  const buttons = ["#8d8d8d", "#8d8d8d", "#e95420"]
    .map(
      (color, i) =>
        `<circle cx="${box.x + box.width - 110 + i * 38}" cy="${box.y + box.bar / 2}" r="12" fill="${color}"/>`
    )
    .join("");
  return `<defs>
    <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e95420"/><stop offset=".5" stop-color="#8f2a6b"/><stop offset="1" stop-color="#2c0a2e"/></linearGradient>
    <clipPath id="window"><rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="22"/></clipPath>
  </defs>
  <path fill="url(#desk)" d="M0 0H${width}V${height}H0Z"/>
  <g clip-path="url(#window)">
    <path fill="#300a24" d="M0 0H${width}V${height}H0Z"/>
    <path fill="#2d2d2d" d="M0 0H${width}V${box.y + box.bar}H0Z"/>${buttons}
  </g>`;
};

// The whole picture, for the story and the link preview. Classic has none.
export const scene = (
  theme: Theme,
  direction: Direction,
  width: number,
  height: number
) => {
  const isTall = height > width;
  const art = {
    classic: () => "",
    matrix: () =>
      rain(width, height, isTall ? 40 : 30, (x, y) => {
        // Bright at the edges, almost off behind the text
        const distance = isTall
          ? Math.min(y / 0.13, (1 - y) / 0.16)
          : (1 - x) / 0.16;
        return Math.max(0.13, 1 - distance * 0.87);
      }),
    terminal: () => desktop(width, height),
    launch: () => launchDay(direction, width, height),
    summer: () => sky(width, height),
  }[theme]();
  if (!art) return null;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${art}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
