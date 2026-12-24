import { describeTimer, parseTimer, UNITS } from "@/lib/timer";
import type { NextApiRequest, NextApiResponse } from "next";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const WIDTH = 1200;
const HEIGHT = 630;
const PADDING = 72;
const LABEL_WIDTH = 120;
const BAR_WIDTH = WIDTH - 2 * PADDING - LABEL_WIDTH;

// These files come from @fontsource/google-sans, without their GSUB table: the
// image library fails on it, and only ligatures and digit styles are lost
const loadFont = async (subset: "latin" | "greek", weight: 400 | 600) => ({
  name: `Google Sans ${subset}`,
  data: await readFile(
    join(
      process.cwd(),
      "assets/fonts",
      `google-sans-${subset}-${weight}-normal.woff`
    )
  ),
  weight,
});

const fonts = Promise.all([
  loadFont("latin", 400),
  loadFont("latin", 600),
  loadFont("greek", 400),
  loadFont("greek", 600),
]);

// The image shown when a timer's link is shared. Apps keep a copy of it, so it
// has the date and not the count, which would be out of date right away.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const now = new Date();
  const { date, label, isSet } = parseTimer(req.query, now);
  const accent = date > now ? "#5fc9ea" : "#ff8a5c";
  const title = label || (isSet ? "Time flies" : "Time flies. Watch it go.");
  // With no timer to show, fill the bars from a date that shows them off
  const from = isSet ? date : new Date("1982-07-08T10:00Z");
  const elapsed = Math.abs(now.getTime() - from.getTime());

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: `64px ${PADDING}px`,
          color: "#e8eff5",
          background: "#0b131b",
          fontFamily: "Google Sans latin, Google Sans greek",
        }}
      >
        <div
          style={{
            display: "block",
            lineClamp: 2,
            fontSize: title.length > 20 ? 76 : 104,
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div style={{ marginTop: 20, fontSize: 40, color: accent }}>
          {isSet ? describeTimer(date, now) : "Count from any date, or to it"}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: "auto",
          }}
        >
          {UNITS.map(({ label: unit, ms }) => (
            <div
              key={unit}
              style={{ display: "flex", height: 26, alignItems: "center" }}
            >
              <div style={{ width: LABEL_WIDTH, fontSize: 20, color: "#8fa2b4" }}>
                {unit}
              </div>
              <div
                style={{
                  display: "flex",
                  width: BAR_WIDTH,
                  height: 4,
                  background: "#22313f",
                }}
              >
                <div
                  style={{
                    width: ((elapsed / ms) % 1) * BAR_WIDTH,
                    height: 4,
                    background: accent,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT, fonts: await fonts }
  );

  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.send(Buffer.from(await image.arrayBuffer()));
}
