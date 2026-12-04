"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createWalker } from "@/lib/pixel/walker";
import { Raster } from "@/lib/pixel/raster";
import { C, NIGHT_RGB, DAY_RGB, EMISSIVE } from "@/lib/pixel/palette";
import { W, H, OBJ, buildRoom, drawFrame, drawObjectCue, bakeLights, nightLights, dayLights, burstPetals } from "@/lib/pixel/room";
import { env, getState, setState, bootComputer, type AppId } from "@/lib/state";
import { NIMBRIAL_MARK } from "@/lib/pixel/nimbrial";
import { toggleLight } from "@/lib/light";

// What each object in the room is and what clicking it does
export const OBJECTS: Record<number, { name: string; hint: string; app?: AppId; act?: "computer" | "light" | "petals" }> = {
  [OBJ.COMPUTER]: { name: "Computer and Attack Shark keyboard", hint: "Click to boot ChrisOS", act: "computer" },
  [OBJ.LAMP]: { name: "Lamp", hint: "Switch between light and dark", act: "light" },
  [OBJ.BONSAI]: { name: "Sakura bonsai", hint: "Give it a shake", act: "petals" },
  [OBJ.PEGBOARD]: { name: "Tool wall", hint: "My stack", app: "stack" },
  [OBJ.CORK]: { name: "Corkboard", hint: "The road so far", app: "timeline" },
  [OBJ.NEON]: { name: "Neon sign", hint: "Let's build: contact", app: "contact" },
  [OBJ.POSTER]: { name: "Nimbrial poster", hint: "About me", app: "about" },
  [OBJ.CABINET]: { name: "Filing cabinet", hint: "All 10 projects", app: "projects" },
  [OBJ.BLUEPRINT]: { name: "IDA blueprint", hint: "The flagship build", app: "ida" },
  [OBJ.RACK]: { name: "Server rack", hint: "System monitor", app: "monitor" },
  [OBJ.KITEBOARD]: { name: "2026 Duotone TS Big Air SLS", hint: "Hobbies and interests", app: "interests" },
  [OBJ.TOOLBOX]: { name: "Toolbox", hint: "Open the terminal", app: "terminal" },
};

// Runs an object's action
export function activate(id: number) {
  const o = OBJECTS[id];
  if (!o) return;
  if (o.act === "computer") bootComputer();
  else if (o.act === "light") toggleLight();
  else if (o.act === "petals") {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) burstPetals(70);
  }
  else if (o.app) bootComputer(o.app);
}
//-----------//

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);

const codingJokes = [
  "Why did the developer go broke? He used up all his cache.",
  "I told my computer I needed a break. It said no problem. It froze.",
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "Why did the database administrator leave the party? Too many joins.",
  "What did the semicolon say to the line of code? I think we should end things.",
  "Why did the function start lifting weights? It wanted stronger arguments.",
  "Why did the programmer bring a ladder? To reach the top of the stack.",
  "I named my dog JavaScript. He fetches, but only when I promise him a treat.",
  "What does a programmer put on a sore finger? A patch.",
  "My code and I have a lot in common. We both work better after a short break.",
];

// The pixel-art workshop: renders the indexed buffer to a crisp scaled canvas
export default function RoomCanvas({ scale, revealed, onPipVisit }: {
  scale: number;
  revealed: boolean;
  onPipVisit: (point: { x: number; y: number } | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hover = useRef(0);
  const objectCue = useRef<{ id: number; start: number } | null>(null);
  const arrival = useRef<number | null>(null);
  const kiteIntroduced = useRef(false);

  useEffect(() => {
    arrival.current = revealed ? performance.now() : null;
  }, [revealed]);
  const character = useRef<HTMLDivElement>(null);
  const [joke, setJoke] = useState("");
  const lastJoke = useRef(-1);
  const characterHovered = useRef(false);
  const jokeStarted = useRef<number | null>(null);
  const dismissJoke = () => {
    jokeStarted.current = null;
    setJoke("");
    clearTimeout(jokeTimer.current);
  };
  const jokeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(jokeTimer.current), []);

  const tellJoke = () => {
    const count = codingJokes.length;
    const next = lastJoke.current < 0
      ? Math.floor(Math.random() * count)
      : (lastJoke.current + 1 + Math.floor(Math.random() * (count - 1))) % count;
    lastJoke.current = next;
    jokeStarted.current = performance.now();
    setJoke(codingJokes[next]);
    clearTimeout(jokeTimer.current);
    jokeTimer.current = setTimeout(dismissJoke, 5500);
  };

  const scene = useMemo(() => {
    const base = new Raster(W, H);
    buildRoom(base);
    const frame = new Raster(W, H);
    const backdrop = new Raster(W, H);
    buildRoom(backdrop, false);
    // Bounding boxes per object, so hover outlines only scan what they need
    const boxes: Record<number, [number, number, number, number]> = {};
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const id = base.ids[y * W + x];
        if (!id) continue;
        const b = boxes[id] ?? (boxes[id] = [x, y, x, y]);
        b[0] = Math.min(b[0], x);
        b[1] = Math.min(b[1], y);
        b[2] = Math.max(b[2], x);
        b[3] = Math.max(b[3], y);
      }
    return { base, frame, backdrop, boxes, night: bakeLights(nightLights()), day: bakeLights(dayLights()) };
  }, []);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    // Stamp the official mark into the indexed rug with the same 2:1 projection as the floor.
    const mark = new Path2D();
    mark.addPath(new Path2D(NIMBRIAL_MARK), new DOMMatrix([0.051, 0.0255, -0.051, 0.0255, 197, 168]));
    for (let y = 168; y < 199; y++) {
      for (let x = 165; x < 227; x++) {
        const i = y * W + x;
        if (scene.base.idx[i] === C.RUG_MARK) continue;
        if (scene.base.ids[i] === 0 && ctx.isPointInPath(mark, x + 0.5, y + 0.5, "evenodd")) {
          scene.base.idx[i] = C.RUG_MARK;
        }
      }
    }
    const img = ctx.createImageData(W, H);
    const out = img.data;
    let raf = 0;
    let last = performance.now();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let bootStart = -Infinity;
    let previousMode = "room";
    const walk = createWalker();
    const marker = character.current!;
    let lastPose: ReturnType<typeof walk> | undefined;
    const { base, frame, backdrop, boxes, night, day } = scene;
    let coffeeBefore = false;
    let coffeeCount = 0;

    // Composites one frame: palette, lighting with ordered dither, hover outline
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const arrivalAge = arrival.current === null ? Infinity : Math.max(0, (now - arrival.current) / 1000);
      const welcomeGlow = !motion.matches && arrivalAge < 1.6 ? 0.22 * Math.sin(arrivalAge / 1.6 * Math.PI) : 0;
      const L = Math.max(env.level, welcomeGlow);
      frame.copyFrom(base);
      const { mode } = getState();
      if (mode === "os" && previousMode === "room") bootStart = t;
      previousMode = mode;
      const monitorAge = mode === "os" ? t - bootStart : arrivalAge;
      drawFrame(frame, t, dt, hover.current, monitorAge, motion.matches);

      const cue = objectCue.current;
      if (cue && mode === "room") {
        const progress = (now - cue.start) / 380;
        if (progress < 1) {
          drawObjectCue(frame, base, backdrop, cue.id, Math.max(0, progress));
        } else {
          objectCue.current = null;
          activate(cue.id);
        }
      } else if (cue) {
        objectCue.current = null;
      }

      const jokeAge = jokeStarted.current === null ? Infinity : now - jokeStarted.current;
      const chuckle = jokeAge >= 0 && jokeAge < 820 ? Math.round(Math.abs(Math.sin(jokeAge / 72)) * 2) : 0;
      const paused = arrival.current === null || mode !== "room" || characterHovered.current || jokeStarted.current !== null;
      const pose = walk(frame, dt, motion.matches, paused, chuckle);
      if (!lastPose || pose.x !== lastPose.x || pose.top !== lastPose.top || pose.bottom !== lastPose.bottom) {
        marker.style.left = `${(pose.x / W) * 100}%`;
        marker.style.top = `${((pose.top - 2) / H) * 100}%`;
        marker.style.height = `${((pose.bottom - pose.top + 4) / H) * 100}%`;
        marker.hidden = false;
        lastPose = pose;
      }
      if (pose.coffee !== coffeeBefore) {
        coffeeBefore = pose.coffee;
        if (!pose.coffee) {
          onPipVisit(null);
        } else if (mode === "room" && ++coffeeCount % 2 === 1) {
          const bounds = c.getBoundingClientRect();
          onPipVisit({
            x: bounds.left + (pose.x + 32) / W * bounds.width,
            y: bounds.top + (pose.top - 10) / H * bounds.height,
          });
        }
      }
      const idx = frame.idx;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const o = i * 4;
          const p = idx[i];
          if (p === C.VOID) {
            out[o + 3] = 0;
            continue;
          }
          const n = NIGHT_RGB[p];
          const d = DAY_RGB[p];
          let r = n[0] + (d[0] - n[0]) * L;
          let g = n[1] + (d[1] - n[1]) * L;
          let b = n[2] + (d[2] - n[2]) * L;
          if (p === C.BULB) {
            const k = L;
            r = r + (255 - r) * k;
            g = g + (246 - g) * k;
            b = b + (214 - b) * k;
          } else if (!EMISSIVE.has(p)) {
            const li = i * 3;
            const th = BAYER[(y & 3) * 4 + (x & 3)] * 22;
            const ar = night[li] * (1 - L) + day[li] * L;
            const ag = night[li + 1] * (1 - L) + day[li + 1] * L;
            const ab = night[li + 2] * (1 - L) + day[li + 2] * L;
            r += Math.floor((ar + th) / 22) * 22 * 0.55;
            g += Math.floor((ag + th) / 22) * 22 * 0.55;
            b += Math.floor((ab + th) / 22) * 22 * 0.55;
          }
          out[o] = r > 255 ? 255 : r;
          out[o + 1] = g > 255 ? 255 : g;
          out[o + 2] = b > 255 ? 255 : b;
          out[o + 3] = 255;
        }
      }

      // Pink pixel outline around whatever is hovered
      const h = hover.current;
      const bb = h ? boxes[h] : null;
      if (bb) {
        const ids = frame.ids;
        for (let y = Math.max(1, bb[1] - 1); y <= Math.min(H - 2, bb[3] + 1); y++)
          for (let x = Math.max(1, bb[0] - 1); x <= Math.min(W - 2, bb[2] + 1); x++) {
            const i = y * W + x;
            if (ids[i] === h) continue;
            if (ids[i - 1] === h || ids[i + 1] === h || ids[i - W] === h || ids[i + W] === h) {
              const o = i * 4;
              out[o] = 236;
              out[o + 1] = 242;
              out[o + 2] = 255;
              out[o + 3] = 255;
            }
          }
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(render);
    };
    //-----------//

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [scene, onPipVisit]);

  // Finds the object under the pointer, with a 1px forgiveness radius
  const pick = (e: React.PointerEvent | React.MouseEvent) => {
    const rect = canvas.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
    const ids = scene.base.ids;
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const id = ids[yy * W + xx];
      if (id && OBJECTS[id]) return id;
    }
    return 0;
  };
  //-----------//

  return (
    <div className="room-scene">
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="room-canvas"
        style={{ width: W * scale, height: H * scale }}
        onPointerMove={(e) => {
          const id = pick(e);
          if (id !== hover.current) {
            hover.current = id;
            const o = OBJECTS[id];
            if (id === OBJ.KITEBOARD && !kiteIntroduced.current) {
              kiteIntroduced.current = true;
              setState({ hint: "Pip · That kiteboard opens hobbies and interests" });
            } else {
              setState({ hint: o ? `${o.name} · ${o.hint}` : null });
            }
            canvas.current!.style.cursor = id ? "var(--cursor-pointer)" : "";
          }
        }}
        onPointerLeave={() => {
          hover.current = 0;
          canvas.current!.style.cursor = "";
          setState({ hint: null });
        }}
        onClick={(e) => {
          const id = pick(e);
          if (!id) return;
          const animated = id === OBJ.CABINET || id === OBJ.BLUEPRINT || id === OBJ.KITEBOARD;
          if (animated && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            objectCue.current = { id, start: performance.now() };
          } else {
            objectCue.current = null;
            activate(id);
          }
        }}
        role="img"
        aria-label="Pixel-art workshop. Open Pip for navigation and room controls."
      />
      <div className="room-character" ref={character} hidden>
        <button
          type="button"
          className="room-character-button"
          aria-label="Ask Christopher for a coding dad joke"
          onPointerEnter={(event) => {
            if (event.pointerType === "touch") return;
            characterHovered.current = true;
            tellJoke();
          }}
          onPointerLeave={() => { characterHovered.current = false; }}
          onClick={tellJoke}
          onKeyDown={(event) => {
            if (event.key === "Escape") dismissJoke();
          }}
        />
        <div className={`room-joke ${joke ? "is-speaking" : ""}`} role="status">{joke}</div>
      </div>
    </div>
  );
}
//-----------//
