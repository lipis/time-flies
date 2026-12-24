import { MARK_PATH } from "@/components/Mark";
import { scene } from "@/lib/art";
import { PALETTES } from "@/lib/themes";
import { describeTimer, parseTimer } from "@/lib/timer";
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

// The image shown when a timer's link is shared. Apps keep a copy of it, so it
// has the date and not the count, which would be out of date right away.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const now = new Date();
  const { date, label, theme, isSet } = parseTimer(req.query, now);
  const direction = date > now ? "until" : "since";
  const { paper, ink, [direction]: accent } = PALETTES[theme];
  const picture = scene(theme, direction, WIDTH, HEIGHT);
  const isTerminal = theme === "terminal";
  const family =
    isTerminal || theme === "matrix" ? "ubuntu-sans-mono" : "google-sans";
  const title = label || (isSet ? "Time flies" : "Time flies. Watch it go.");

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: isTerminal ? "136px 88px 76px" : "72px 80px",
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
            fontSize: title.length > 20 ? 84 : 120,
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div style={{ marginTop: 24, fontSize: 52, color: accent }}>
          {isSet ? describeTimer(date, now) : "Count from any date, or to it"}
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
