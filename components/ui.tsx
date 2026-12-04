"use client";

import { forwardRef, useEffect, useMemo, useRef } from "react";
import { animate, stagger, steps } from "animejs";
import { onceVisible } from "@/lib/anim";
import { prefersReducedMotion } from "@/lib/scroll";

// Seeded random so pixel patterns render identically on server and client
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
//-----------//

/* ------------------------------------------------------------------ */
/* Segmented bar                                                        */
/* ------------------------------------------------------------------ */

type SegProps = { cells?: number; value?: number; className?: string; label?: string };

// Segmented progress bar; value is 0 to 1, or drive it live through the ref
export const Seg = forwardRef<HTMLDivElement, SegProps>(function Seg({ cells = 36, value = 0, className = "", label }, ref) {
  const on = Math.round(value * cells);
  return (
    <div className={`seg ${className}`} ref={ref} role={label ? "img" : undefined} aria-label={label}>
      {Array.from({ length: cells }).map((_, i) => (
        <i key={i} className={i < on ? "on" : ""} />
      ))}
    </div>
  );
});
//-----------//

// Lights a segmented bar's cells up to a fraction
export function setSeg(el: HTMLElement | null, v: number) {
  if (!el) return;
  const cells = el.children;
  const on = Math.round(Math.min(1, Math.max(0, v)) * cells.length);
  for (let i = 0; i < cells.length; i++) cells[i].classList.toggle("on", i < on);
}
//-----------//

// Fills a segmented bar cell by cell when it scrolls into view
export function SegReveal({ cells, value, className = "", label }: SegProps & { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (prefersReducedMotion()) {
      setSeg(el, value);
      return;
    }
    return onceVisible(el, () => {
      const o = { v: 0 };
      animate(o, { v: value, duration: 1200, ease: "outQuad", onUpdate: () => setSeg(el, o.v) });
    });
  }, [value]);
  return <Seg ref={ref} cells={cells} value={0} className={className} label={label} />;
}
//-----------//

/* ------------------------------------------------------------------ */
/* Pixel dissolve band between light and dark sections                */
/* ------------------------------------------------------------------ */

// A band of squares that dissolves from one colour into the next, popping in on scroll
export function PixelEdge({ from, to, flip = false, seed = 7 }: { from: string; to: string; flip?: boolean; seed?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const cols = 72;
  const rows = 9;
  const cells = useMemo(() => {
    const r = seeded(seed);
    const out: { x: number; y: number }[] = [];
    for (let y = 0; y < rows; y++) {
      const density = (y + 1) / (rows + 1);
      for (let x = 0; x < cols; x++) if (r() < density) out.push({ x, y });
    }
    return out;
  }, [seed]);

  useEffect(() => {
    const el = ref.current!;
    if (prefersReducedMotion()) return;
    const rects = el.querySelectorAll("rect.px");
    rects.forEach((r) => ((r as SVGRectElement).style.opacity = "0"));
    return onceVisible(el, () => {
      animate(rects, { opacity: [0, 1], duration: 40, delay: stagger(3, { from: "random" }), ease: steps(1) });
    }, 0.1);
  }, []);

  return (
    <svg
      ref={ref}
      className="pixel-edge"
      viewBox={`0 0 ${cols} ${rows}`}
      preserveAspectRatio="none"
      style={{ background: from, transform: flip ? "scaleY(-1)" : undefined }}
      aria-hidden="true"
    >
      {cells.map((c, i) => (
        <rect key={i} className="px" x={c.x} y={c.y} width="1.02" height="1.02" fill={to} />
      ))}
    </svg>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Pixel field: the scattered square texture from the reference card  */
/* ------------------------------------------------------------------ */

// Canvas of squares thinning out from one side, with a few cells twinkling
export function PixelField({ color = "#c9d1dd", side = "left" }: { color?: string; side?: "left" | "right" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const cell = 10;
    let raf = 0;
    let grid: { x: number; y: number; on: boolean }[] = [];
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = color;
      grid.forEach((g) => g.on && ctx.fillRect(g.x * cell, g.y * cell, cell - 1, cell - 1));
    };
    const build = () => {
      c.width = c.clientWidth;
      c.height = c.clientHeight;
      const r = seeded(11);
      const cols = Math.ceil(c.width / cell);
      const rows = Math.ceil(c.height / cell);
      grid = [];
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const t = x / cols;
          const edge = 0.34 + Math.sin(y * 0.18) * 0.05 + Math.sin(y * 0.05) * 0.06;
          const d = side === "left" ? t : 1 - t;
          const p = d < edge ? 0.92 - d * 0.6 : Math.max(0, 0.45 - (d - edge) * 5);
          if (r() < p) grid.push({ x, y, on: true });
        }
      draw();
    };
    build();
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting || prefersReducedMotion()) return;
      let last = 0;
      const tick = (t: number) => {
        if (t - last > 120) {
          for (let i = 0; i < 6; i++) {
            const g = grid[(Math.random() * grid.length) | 0];
            if (g) g.on = !g.on;
          }
          draw();
          last = t;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(c);
    addEventListener("resize", build);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("resize", build);
    };
  }, [color, side]);
  return <canvas ref={ref} className="pixel-field" aria-hidden="true" />;
}
//-----------//

/* ------------------------------------------------------------------ */
/* Dot-matrix heading reveal                                            */
/* ------------------------------------------------------------------ */

// Wraps each character so a heading can flicker on like an LED sign
export function DotTitle({ text, as = "h2", className = "" }: { text: string; as?: "h1" | "h2" | "h3"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (prefersReducedMotion()) return;
    const chars = el.querySelectorAll(".ch");
    chars.forEach((c) => ((c as HTMLElement).style.opacity = "0"));
    return onceVisible(el, () => {
      animate(chars, {
        opacity: [0, 1, 0.3, 1],
        duration: 420,
        delay: stagger(35, { from: "random" }),
        ease: steps(4),
      });
    }, 0.2);
  }, []);
  const Tag = as;
  return (
    <Tag ref={ref} className={`dot ${className}`} aria-label={text}>
      {text.split("\n").map((line, li) => (
        <span className="dot-line" key={li} aria-hidden="true">
          {Array.from(line).map((ch, i) => (
            <span className="ch" key={i}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
//-----------//
