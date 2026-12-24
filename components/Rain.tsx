import { GLYPHS } from "@/lib/art";
import { PALETTES } from "@/lib/themes";
import { useEffect, useRef } from "react";

const CELL = 18;
const FRAME = 60;

// The falling code behind the Matrix theme
const Rain = () => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyphs = GLYPHS.map((path) => new Path2D(path));
    const { paper } = PALETTES.matrix;
    let rows = 0;
    let drops: { row: number; wait: number; glyph: Path2D }[] = [];

    const start = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      const { clientWidth: width, clientHeight: height } = element;
      element.width = width * ratio;
      element.height = height * ratio;
      ctx.scale(ratio, ratio);
      ctx.lineCap = "round";
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, width, height);
      rows = Math.ceil(height / CELL);
      drops = Array.from({ length: Math.ceil(width / CELL) }, () => ({
        row: Math.floor(Math.random() * rows * 1.5) - rows / 2,
        // Some columns are slower than others
        wait: 1 + Math.floor(Math.random() * 3),
        glyph: glyphs[0],
      }));
      // Not an empty page first, and all there is when things shouldn't move
      for (let i = 0; i < 90; i++) step(i);
    };

    const drawGlyph = (glyph: Path2D, x: number, y: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(CELL / 13, CELL / 13);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = color;
      ctx.stroke(glyph);
      ctx.restore();
    };

    // What's there fades a little, and every drop moves down by one
    const step = (count: number) => {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, element.width, element.height);
      ctx.globalAlpha = 1;
      drops.forEach((drop, column) => {
        if (count % drop.wait > 0) return;
        const x = column * CELL;
        drawGlyph(drop.glyph, x, drop.row * CELL, "#1fae55");
        drop.row++;
        drop.glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
        drawGlyph(drop.glyph, x, drop.row * CELL, "#c8ffd8");
        if (drop.row > rows && Math.random() < 0.06) drop.row = -1;
      });
    };

    start();
    window.addEventListener("resize", start);

    let request = 0;
    let last = 0;
    let count = 0;
    const animate = (time: number) => {
      request = requestAnimationFrame(animate);
      if (time - last < FRAME) return;
      last = time;
      step(count++);
    };
    if (!calm) request = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("resize", start);
    };
  }, []);

  return <canvas ref={canvas} className="size-full" />;
};

export default Rain;
