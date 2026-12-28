import { MARK_PATH } from "@/components/Mark";
import { scene } from "@/lib/art";
import { PALETTES } from "@/lib/themes";
import { describeTimer, parseTimer } from "@/lib/timer";
import { TEXTS, toLocale } from "@/locales";
import type { NextApiRequest, NextApiResponse } from "next";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// These files come from @fontsource. Google Sans is without its GSUB table: the
// image library fails on it, and only ligatures and digit styles are lost.
const loadFont = async (
  family: "google-sans" | "ubuntu-sans-mono",
  subset: "latin" | "greek",
  weight: 400 | 600
) => ({
  name: `${family} ${subset}`,
  data: await readFile(
    join(
      process.cwd(),
      "assets/fonts",
      `${family}-${subset}-${weight}-normal.woff`
    )
  ),
  weight,
});

const fonts = Promise.all(
  (["google-sans", "ubuntu-sans-mono"] as const).flatMap((family) => [
    loadFont(family, "latin", 400),
    loadFont(family, "latin", 600),
    loadFont(family, "greek", 400),
    loadFont(family, "greek", 600),
  ])
);

const WIDTH = 1200;
const HEIGHT = 630;

// Nothing here can measure text, so it goes by how many letters fit in a line
const fitsInTwoLines = (text: string, letters: number) => {
  let lines = 1;
  let used = 0;
  for (const { length } of text.split(/\s+/)) {
    if (length > letters) return false;
    if (used > 0 && used + 1 + length > letters) {
      lines++;
      used = 0;
    }
    used += (used > 0 ? 1 : 0) + length;
  }
  return lines <= 2;
};

// The image shown when a timer's link is shared. Apps keep a copy of it, so it
// has the date and not the count, which would be out of date right away.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const now = new Date();
  const { date, label, theme, isSet } = parseTimer(req.query, now);
  const texts = TEXTS[toLocale(req.query.lang)];
  const direction = date > now ? "until" : "since";
  const { paper, ink, [direction]: accent } = PALETTES[theme];
  const picture = scene(theme, direction, WIDTH, HEIGHT);
  const isTerminal = theme === "terminal";
  const isMono = isTerminal || theme === "matrix";
  const family = isMono ? "ubuntu-sans-mono" : "google-sans";
  const title = label || (isSet ? texts.home.untitled : texts.home.title);
  const subtitle = isSet ? describeTimer(date, now, texts) : texts.preview;

  // The rocket needs the space on the right
  const margin = isTerminal ? 88 : 80;
  const textWidth = WIDTH - 2 * margin - (theme === "launch" ? 160 : 0);
  // Letters are about half as wide as the size of the font
  const titleSize =
    (title.length > 20 ? [84, 72, 62] : [120, 84]).find((size) =>
      fitsInTwoLines(title, textWidth / (size * 0.55))
    ) ?? 56;
  const subtitleSize = Math.min(
    52,
    textWidth / (subtitle.length * (isMono ? 0.57 : 0.5))
  );

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: isTerminal ? `136px ${margin}px 76px` : `72px ${margin}px`,
          color: ink,
          background: paper,
          fontFamily: `${family} latin, ${family} greek`,
        }}
      >
        {picture && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picture}
            alt=""
            width={WIDTH}
            height={HEIGHT}
            style={{ position: "absolute", top: 0, left: 0 }}
          />
        )}
        {isTerminal && (
          <div
            style={{
              position: "absolute",
              top: 47,
              left: 0,
              width: WIDTH,
              display: "flex",
              justifyContent: "center",
              fontSize: 28,
            }}
          >
            you@time-flies: ~
          </div>
        )}
        <div
          style={{
            display: "block",
            lineClamp: 2,
            width: textWidth,
            wordBreak: "break-word",
            fontSize: titleSize,
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div style={{ marginTop: 24, fontSize: subtitleSize, color: accent }}>
          {subtitle}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: "auto",
            fontSize: 36,
          }}
        >
          <svg
            width="54"
            height="54"
            viewBox="0 0 32 32"
            fill={accent}
            style={{ marginRight: 18 }}
          >
            <path fillRule="evenodd" d={MARK_PATH} />
          </svg>
          time-flies.lipis.dev
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT, fonts: await fonts }
  );

  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.send(Buffer.from(await image.arrayBuffer()));
}
