"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { coffeePosition, createWalker, drawMug, type WalkOrder } from "@/lib/pixel/walker";
import { Raster } from "@/lib/pixel/raster";
import { C, NIGHT_RGB, DAY_RGB, EMISSIVE } from "@/lib/pixel/palette";
import { W, H, OBJ, CLAUDE_SHELF_POSITION, buildRoom, drawFrame, drawObjectCue, drawLaptop, drawToolboxDrawer, drawToolboxItem, toolboxItems, bakeLights, nightLights, dayLights, laptopLights, burstPetals } from "@/lib/pixel/room";
import { env, getState, setState, bootComputer, type AppId } from "@/lib/state";
import { NIMBRIAL_MARK } from "@/lib/pixel/nimbrial";
import { toggleLight } from "@/lib/light";

export type PipVisit = { x: number; y: number; torch?: boolean };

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
  [OBJ.COFFEE]: { name: "Coffee mug", hint: "Knock it off the desk" },
  [OBJ.CLAUDE]: { name: "Claude figurine", hint: "See what Claude has to say" },
  [OBJ.LAPTOP]: { name: "Laptop", hint: "Open or close the lid" },
  [OBJ.TOOLBOX]: { name: "Toolbox", hint: "See what Christopher pulls out" },
  [OBJ.LAB_BENCH]: { name: "Smart-X sensor bench", hint: "Send a sample sensor reading", app: "workshop-lab" },
};

// Runs an object's action
function activate(id: number) {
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

const aisle = [78, 70] as const;
const computerPosition = [43, 74] as const;
const approaches: Record<number, { point: readonly [number, number]; facing: number }> = {
  [OBJ.COMPUTER]: { point: computerPosition, facing: -1 },
  [OBJ.LAMP]: { point: [39, 114], facing: -1 },
  [OBJ.BONSAI]: { point: [129, 25], facing: 1 },
  [OBJ.PEGBOARD]: { point: [42, 27], facing: 1 },
  [OBJ.CORK]: { point: [96, 22], facing: 1 },
  [OBJ.NEON]: { point: [102, 27], facing: 1 },
  [OBJ.POSTER]: { point: [16, 125], facing: -1 },
  [OBJ.CABINET]: { point: [135, 27], facing: 1 },
  [OBJ.BLUEPRINT]: { point: [37, 26], facing: 1 },
  [OBJ.RACK]: { point: [25, 22], facing: 1 },
  [OBJ.KITEBOARD]: { point: [16, 136], facing: -1 },
  [OBJ.TOOLBOX]: { point: [88, 27], facing: 1 },
  [OBJ.LAB_BENCH]: { point: [57, 26], facing: 1 },
  [OBJ.COFFEE]: { point: [43, 99], facing: -1 },
  [OBJ.CLAUDE]: { point: [42, 75], facing: -1 },
  [OBJ.LAPTOP]: { point: [42, 87], facing: -1 },
  [OBJ.PIP]: { point: [72, 72], facing: 1 },
};

type Dialogue = { speaker: "Pip" | "Christopher"; text: string };
const deskChat: Dialogue[] = [
  { speaker: "Pip", text: "Room for one more coffee?" },
  { speaker: "Christopher", text: "Only if you can promise it won’t spill." },
];
const pipChat: Dialogue[] = [
  { speaker: "Pip", text: "What are we working on today?" },
  { speaker: "Christopher", text: "The portfolio. You’re already the star of the game." },
];

const torchChat: Dialogue[] = [
  { speaker: "Pip", text: "I brought a torch." },
  { speaker: "Christopher", text: "Thanks, Pip. I can find the keyboard again." },
];
const jokeChat: Dialogue[] = [
  { speaker: "Christopher", text: "I’m running out of material." },
  { speaker: "Pip", text: "I put in a feature request." },
];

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
export default function RoomCanvas({ scale, revealed, onPipVisit, interactionRef }: {
  scale: number;
  revealed: boolean;
  interactionRef: React.RefObject<((id: number) => void) | null>;
  onPipVisit: (point: PipVisit | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hover = useRef(0);
  const arrival = useRef<number | null>(null);
  const kiteIntroduced = useRef(false);
  const interactionBusy = useRef(false);

  useEffect(() => {
    arrival.current = revealed ? performance.now() : null;
  }, [revealed]);
  const character = useRef<HTMLDivElement>(null);
  const [joke, setJoke] = useState("");
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [claudeSign, setClaudeSign] = useState(false);
  const [foundTool, setFoundTool] = useState<string | null>(null);
  const lastJoke = useRef(-1);
  const jokesHeard = useRef(0);
  const queuedJokeChat = useRef(false);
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
    if (interactionBusy.current || dialogue) return;
    if (jokesHeard.current++ === 3) {
      dismissJoke();
      queuedJokeChat.current = true;
      return;
    }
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
    const [mugX, mugY] = coffeePosition;
    boxes[OBJ.COFFEE] = [mugX - 3, mugY - 5, mugX + 3, mugY];
    const laptop = boxes[OBJ.LAPTOP];
    const laptopPixels: number[] = [];
    if (laptop) {
      for (let y = laptop[1]; y <= laptop[3]; y++) {
        for (let x = laptop[0]; x <= laptop[2]; x++) {
          const index = y * W + x;
          if (base.ids[index] === OBJ.LAPTOP) laptopPixels.push(index);
        }
      }
      laptop[1] -= 18;
    }
    return { base, frame, backdrop, boxes, laptopPixels, night: bakeLights(nightLights()), day: bakeLights(dayLights()), laptopGlow: bakeLights(laptopLights()) };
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
    const { base, frame, backdrop, boxes, laptopPixels, night, day, laptopGlow } = scene;
    let pending: { id: number; order: WalkOrder; reached: number | null; handoff: number | null } | null = null;
    let spillingSince = -Infinity;
    let toolIndex = -1;
    let showingToolSince: number | null = null;
    let signUntil: number | null = null;
    let previousLight = getState().light;
    let lid = { from: 0, to: 0, since: -Infinity };
    let conversation: { lines: Dialogue[]; since: number; line: number; pause: boolean } | null = null;

    const lidAt = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - lid.since) / 340));
      return lid.from + (lid.to - lid.from) * (1 - (1 - t) ** 3);
    };

    const speak = (lines: Dialogue[], now: number, x: number, top: number, pause: boolean, torch = false) => {
      conversation = { lines, since: now, line: 0, pause };
      setDialogue(lines[0]);
      const bounds = c.getBoundingClientRect();
      onPipVisit({
        x: bounds.left + (x + 42) / W * bounds.width,
        y: bounds.top + (top - 6) / H * bounds.height,
        torch,
      });
    };

    interactionRef.current = (id) => {
      const destination = approaches[id];
      if (!destination || getState().mode !== "room") return;
      pending = { id, order: { route: [aisle, destination.point], facing: destination.facing }, reached: null, handoff: null };
      interactionBusy.current = true;
      if (showingToolSince !== null) {
        showingToolSince = null;
        setFoundTool(null);
      }
      if (conversation) {
        conversation = null;
        setDialogue(null);
        onPipVisit(null);
      }
    };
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
      const { mode, light } = getState();
      const lampWentOut = previousLight && !light;
      previousLight = light;
      if (signUntil !== null && (now >= signUntil || mode !== "room" || arrival.current === null)) {
        signUntil = null;
        setClaudeSign(false);
      }
      if (mode === "os" && previousMode === "room") bootStart = t;
      previousMode = mode;
      const monitorAge = mode === "os" ? t - bootStart : arrivalAge;
      drawFrame(frame, t, dt, hover.current, monitorAge, motion.matches);

      if (mode !== "room" || arrival.current === null) {
        pending = null;
        interactionBusy.current = false;
      }
      if (conversation) {
        const elapsed = now - conversation.since;
        if (mode !== "room" || arrival.current === null || elapsed >= 3500) {
          conversation = null;
          setDialogue(null);
          onPipVisit(null);
        } else if (elapsed >= 1550 && conversation.line === 0) {
          conversation.line = 1;
          setDialogue(conversation.lines[1]);
        }
      }

      const opening = lidAt(now);
      const laptopLevel = opening * (1 - L);
      if (opening > 0) {
        for (const index of laptopPixels) {
          frame.idx[index] = backdrop.idx[index];
          frame.ids[index] = backdrop.ids[index];
        }
        drawLaptop(frame, opening);
      }

      const spillAge = now - spillingSince;
      const coffeeAvailable = spillAge >= 4200;
      if (!coffeeAvailable) {
        const toss = motion.matches ? 1 : Math.max(0, Math.min(1, spillAge / 560));
        const [mugX, mugY] = coffeePosition;
        const x = mugX - Math.round(toss * 8);
        const y = mugY - Math.round(Math.sin(toss * Math.PI) * 8) + Math.round(toss * toss * 34);
        if (toss === 1) {
          frame.rect(x - 6, y, 13, 3, C.BARK);
          frame.line(x - 5, y + 1, x + 5, y + 1, C.WOOD_L);
          frame.rect(x - 1, y - 3, 5, 3, C.BEIGE_L);
        } else {
          drawMug(frame, x, y, -1);
        }
      }

      if (showingToolSince !== null && (now - showingToolSince >= 2900 || mode !== "room")) {
        showingToolSince = null;
        setFoundTool(null);
      }
      const toolAge = showingToolSince === null ? Infinity : now - showingToolSince;
      if (toolAge < 2900) {
        drawToolboxDrawer(frame, motion.matches ? 1 : Math.max(0, Math.min(1, (2900 - toolAge) / 300)));
      }
      const active = pending;
      if (active?.handoff !== null && active?.handoff !== undefined) {
        const close = Math.max(0, 1 - (now - active.handoff) / 260);
        if (close > 0) drawObjectCue(frame, base, backdrop, OBJ.CABINET, close * 0.8);
      }
      const jokeAge = jokeStarted.current === null ? Infinity : now - jokeStarted.current;
      const chuckle = !active && jokeAge >= 0 && jokeAge < 820 ? Math.round(Math.abs(Math.sin(jokeAge / 72)) * 2) : 0;
      const paused = arrival.current === null || mode !== "room" || characterHovered.current || jokeStarted.current !== null || !!conversation?.pause || showingToolSince !== null;
      const pose = walk(frame, dt, motion.matches, paused, chuckle, active?.order ?? null, coffeeAvailable);
      if (showingToolSince !== null && toolIndex >= 0) {
        drawToolboxItem(frame, pose.x + 10, pose.bottom - 21, toolboxItems[toolIndex]);
      }
      if (active && (pose.arrived || motion.matches)) {
        const reached = active.reached ??= now;
        const age = Math.max(0, now - reached);
        const animated = active.id === OBJ.CABINET || active.id === OBJ.BLUEPRINT || active.id === OBJ.KITEBOARD || active.id === OBJ.TOOLBOX;
        if (active.handoff !== null || motion.matches || age >= (animated ? 360 : 220)) {
          if (active.id === OBJ.CABINET && active.handoff === null && !motion.matches) {
            active.handoff = now;
            active.reached = null;
            active.order = { route: [aisle, computerPosition], facing: -1, carrying: true };
          } else {
            pending = null;
            interactionBusy.current = false;
            if (active.id === OBJ.CLAUDE) {
              setClaudeSign(true);
              signUntil = now + 4200;
            } else if (active.id === OBJ.TOOLBOX) {
              toolIndex = toolIndex < 0
                ? Math.floor(Math.random() * toolboxItems.length)
                : (toolIndex + 1 + Math.floor(Math.random() * (toolboxItems.length - 1))) % toolboxItems.length;
              showingToolSince = now;
              setFoundTool(toolboxItems[toolIndex]);
            } else if (active.id === OBJ.COFFEE) spillingSince = now;
            else if (active.id === OBJ.LAPTOP) {
              const to = lid.to ? 0 : 1;
              lid = { from: motion.matches ? to : opening, to, since: now };
            } else if (active.id === OBJ.PIP) {
              speak(pipChat, now, pose.x, pose.top, true);
            } else activate(active.id);
          }
        } else if (animated) {
          if (active.id === OBJ.TOOLBOX) drawToolboxDrawer(frame, age / 360);
          else drawObjectCue(frame, base, backdrop, active.id, age / 360);
        }
      }
      if (!lastPose || pose.x !== lastPose.x || pose.top !== lastPose.top || pose.bottom !== lastPose.bottom) {
        marker.style.left = `${(pose.x / W) * 100}%`;
        marker.style.top = `${((pose.top - 2) / H) * 100}%`;
        marker.style.height = `${((pose.bottom - pose.top + 4) / H) * 100}%`;
        marker.hidden = false;
        lastPose = pose;
      }
      if (mode === "room" && arrival.current !== null) {
        if (lampWentOut && opening > 0.72) speak(torchChat, now, pose.x, pose.top, true, true);
        else if (queuedJokeChat.current && !conversation && !pending) {
          queuedJokeChat.current = false;
          speak(jokeChat, now, pose.x, pose.top, true);
        }
      }
      if (pose.coffee && !coffeeBefore && !conversation && mode === "room" && ++coffeeCount % 2 === 1) {
        speak(deskChat, now, pose.x, pose.top, false);
      }
      coffeeBefore = pose.coffee;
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
            const ar = night[li] * (1 - L) + day[li] * L + laptopGlow[li] * laptopLevel;
            const ag = night[li + 1] * (1 - L) + day[li + 1] * L + laptopGlow[li + 1] * laptopLevel;
            const ab = night[li + 2] * (1 - L) + day[li + 2] * L + laptopGlow[li + 2] * laptopLevel;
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
    return () => {
      cancelAnimationFrame(raf);
      interactionRef.current = null;
    };
  }, [scene, onPipVisit, interactionRef]);

  // Finds the object under the pointer, with a 1px forgiveness radius
  const pick = (e: React.PointerEvent | React.MouseEvent) => {
    const rect = canvas.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
    const ids = scene.frame.ids;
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
          dismissJoke();
          interactionRef.current?.(id);
        }}
        role="img"
        aria-label="Pixel-art workshop. Open Pip for navigation and room controls."
      />
      <div
        className="claude-sign-anchor"
        style={{ left: `${CLAUDE_SHELF_POSITION[0] / W * 100}%`, top: `${(CLAUDE_SHELF_POSITION[1] - 8) / H * 100}%` }}
        role="status"
      >
        {claudeSign && <span className="claude-sign">Have you tried reading the error message?</span>}
      </div>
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
        <div className={`room-joke ${dialogue || foundTool || joke ? "is-speaking" : ""}`} role="status">
          {dialogue ? <><b>{dialogue.speaker}</b> {dialogue.text}</> : foundTool ? <><b>Toolbox</b>{foundTool}</> : joke}
        </div>
      </div>
    </div>
  );
}
//-----------//
