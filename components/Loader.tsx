"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { Seg, setSeg } from "./ui";
import { prefersReducedMotion } from "@/lib/scroll";

const STEPS = ["Chassis", "Engine", "Turbo", "Wheels", "Paint", "Sakura"];

// Boot card in the style of a dot-matrix display, then the screen dissolves away pixel by pixel
export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const seg = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("is-loading");
    if (prefersReducedMotion()) {
      setGone(true);
      document.documentElement.classList.remove("is-loading");
      onDone();
      return;
    }

    // Clears the screen in random square cells to reveal the site
    const dissolve = () => {
      const c = canvas.current!;
      const ctx = c.getContext("2d")!;
      const cell = Math.max(18, Math.round(innerWidth / 48));
      c.width = innerWidth;
      c.height = innerHeight;
      ctx.fillStyle = "#0d1220";
      ctx.fillRect(0, 0, c.width, c.height);
      root.current?.classList.add("is-dissolving");
      const cells: [number, number][] = [];
      for (let y = 0; y < c.height; y += cell) for (let x = 0; x < c.width; x += cell) cells.push([x, y]);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      onDone();
      const o = { n: 0 };
      let drawn = 0;
      animate(o, {
        n: cells.length,
        duration: 900,
        ease: "inQuad",
        onUpdate: () => {
          const to = Math.floor(o.n);
          for (; drawn < to; drawn++) ctx.clearRect(cells[drawn][0], cells[drawn][1], cell, cell);
        },
        onComplete: () => {
          setGone(true);
          document.documentElement.classList.remove("is-loading");
        },
      });
    };
    //-----------//

    const o = { v: 0 };
    animate(o, {
      v: 1,
      duration: 2200,
      ease: "inOutSine",
      onUpdate: () => {
        setSeg(seg.current, o.v);
        setCount(Math.round(o.v * 24));
        setStep(Math.min(STEPS.length - 1, Math.floor(o.v * STEPS.length)));
      },
      onComplete: () => {
        root.current?.querySelector(".boot-card")?.classList.add("is-done");
        window.setTimeout(dissolve, 450);
      },
    });
  }, [onDone]);

  if (gone) return null;

  return (
    <div className="loader" ref={root}>
      <canvas ref={canvas} className="loader-dissolve" />
      <div className="boot-card">
        <p className="boot-title dot">LOADING</p>
        <div className="boot-row">
          <span>ASSETS: {String(count).padStart(2, "0")}/24</span>
          <span>BUILD: CW-26</span>
        </div>
        <Seg ref={seg} cells={40} />
        <div className="boot-foot">
          <span>
            FITTING {STEPS[step].toUpperCase()}...
            <br />
            CHRISTOPHER&apos;S WORKSHOP IS WARMING UP
          </span>
          <span className="pill light">READY</span>
        </div>
      </div>
    </div>
  );
}
//-----------//
