export const THEMES = [
  "classic",
  "matrix",
  "terminal",
  "launch",
  "summer",
] as const;

export type Theme = (typeof THEMES)[number];
export type Direction = "since" | "until";

export const isTheme = (value?: string): value is Theme =>
  THEMES.includes(value as Theme);

interface Palette {
  scheme: "light" | "dark";
  paper: string;
  ink: string;
  muted: string;
  line: string;
  field: string;
  since: string;
  until: string;
  // The story's rows, from seconds to years
  ramp: Record<Direction, string[]>;
}

// Classic is the dark one here, for the story and the link preview. On the page
// it follows the visitor's light or dark mode, in globals.css.
export const PALETTES: Record<Theme, Palette> = {
  classic: {
    scheme: "dark",
    paper: "#0b131b",
    ink: "#e8eff5",
    muted: "#8fa2b4",
    line: "#253340",
    field: "#131e29",
    since: "#ff8a5c",
    until: "#5fc9ea",
    // A sunset when time has passed, a cold morning when it is still to come
    ramp: {
      since: ["#ffd48a", "#ffbb78", "#ffa268", "#ff8a5c", "#fa7468", "#f0607a", "#e5558f"],
      until: ["#b4f3df", "#8fe4e6", "#74d6ea", "#5fc9ea", "#62b4f1", "#6fa2f7", "#8593fd"],
    },
  },
  matrix: {
    scheme: "dark",
    paper: "#020a05",
    ink: "#dcffe6",
    muted: "#74c690",
    line: "#15402a",
    field: "#06160c",
    since: "#37f277",
    until: "#7df9d0",
    ramp: {
      since: ["#f0fff4", "#d4ffe0", "#b0ffc8", "#8bffb0", "#66fa98", "#4df58a", "#37f277"],
      until: ["#f0fffa", "#d8fff2", "#c2ffea", "#aefee3", "#9cfcdc", "#8cfbd6", "#7df9d0"],
    },
  },
  terminal: {
    scheme: "dark",
    paper: "#300a24",
    ink: "#ffffff",
    muted: "#c9afc1",
    line: "#5b3350",
    field: "#411433",
    since: "#ff9561",
    until: "#5fe0e4",
    ramp: {
      since: ["#ffffff", "#fff0e8", "#ffdfcf", "#ffcdb4", "#ffba98", "#ffa77c", "#ff9561"],
      until: ["#ffffff", "#e8fcfc", "#cef7f8", "#b3f1f3", "#97ecee", "#7be6e9", "#5fe0e4"],
    },
  },
  launch: {
    scheme: "dark",
    paper: "#0d0b21",
    ink: "#fff6ec",
    muted: "#aea8d3",
    line: "#2f2b59",
    field: "#17143a",
    since: "#ff7d9c",
    until: "#ffb23e",
    ramp: {
      since: ["#ffd166", "#ffb15e", "#ff946b", "#ff7d9c", "#ee76c8", "#c587f5", "#9d9aff"],
      until: ["#fff1b8", "#ffe08a", "#ffcb62", "#ffb23e", "#ff9c42", "#ff8450", "#ff6f66"],
    },
  },
  summer: {
    scheme: "light",
    paper: "#eefafb",
    ink: "#0b2f4a",
    muted: "#304d62",
    line: "#b5d8e1",
    field: "#ffffff",
    since: "#b8390e",
    until: "#086a8a",
    ramp: {
      since: ["#a84d06", "#b0430a", "#b8390e", "#b42f2f", "#a92a4b", "#962a64", "#7c2d7a"],
      until: ["#0a736e", "#086d7c", "#086a8a", "#0b5f92", "#175497", "#264899", "#363d99"],
    },
  },
};

// What the page's own colors are replaced with. Only on screens: paper is white.
export const themeCss = (theme: Theme) => {
  if (theme === "classic") return "";
  const { scheme, ramp: _, ...colors } = PALETTES[theme];
  const variables = Object.entries(colors).map(([k, v]) => `--${k}:${v}`);
  return `@media screen{:root:root{color-scheme:${scheme};${variables.join(";")}}}`;
};
