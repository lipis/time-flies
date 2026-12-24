import { MARK_PATH } from "@/components/Mark";
import { describeTimer, parseTimer } from "@/lib/timer";
import type { NextApiRequest, NextApiResponse } from "next";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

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

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "72px 80px",
          color: "#e8eff5",
          background: "#0b131b",
          fontFamily: "Google Sans latin, Google Sans greek",
        }}
      >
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
            width="48"
            height="48"
            viewBox="0 0 32 32"
            fill="none"
            stroke={accent}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: 18 }}
          >
            <path d={MARK_PATH} />
          </svg>
          time-flies.lipis.dev
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await fonts }
  );

  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.send(Buffer.from(await image.arrayBuffer()));
}
