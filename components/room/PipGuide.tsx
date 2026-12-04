"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { bootComputer } from "@/lib/state";
import type { PipVisit } from "./RoomCanvas";
import { OBJ } from "@/lib/pixel/room";

const destinations = [
  [OBJ.COMPUTER, "Open ChrisOS"],
  [OBJ.PIP, "Talk to Christopher"],
  [OBJ.CLAUDE, "Read Claude’s sign"],
  [OBJ.LAPTOP, "Toggle laptop lid"],
  [OBJ.COFFEE, "Knock over the coffee"],
  [OBJ.CABINET, "Browse projects"],
  [OBJ.BLUEPRINT, "Explore IDA"],
  [OBJ.PEGBOARD, "View tools"],
  [OBJ.CORK, "View timeline"],
  [OBJ.POSTER, "About Christopher"],
  [OBJ.KITEBOARD, "Hobbies and interests"],
  [OBJ.NEON, "Get in touch"],
  [OBJ.RACK, "System monitor"],
  [OBJ.LAB_BENCH, "Try the sensor bench"],
  [OBJ.TOOLBOX, "Open the toolbox"],
  [OBJ.LAMP, "Switch theme"],
  [OBJ.BONSAI, "Shake the bonsai"],
] as const;

type Direction = "left" | "right" | "up" | "down";

function directionOf(x: number, y: number): Direction {
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? "left" : "right";
  return y < 0 ? "up" : "down";
}

const arrowSteps: Partial<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function PipGuide({ visit, onRoomInteraction }: {
  visit: PipVisit | null;
  onRoomInteraction: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [visitPosition, setVisitPosition] = useState<{ x: number; y: number } | null>(null);
  const [dismissedVisit, setDismissedVisit] = useState<typeof visit>(null);
  const [direction, setDirection] = useState<Direction>("left");
  const [position, setPosition] = useState({ x: 1, y: 0.66 });
  const panelId = useId();
  const moveHintId = useId();
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; startX: number; startY: number; lastX: number; lastY: number; moved: boolean } | null>(null);

  useEffect(() => {
    const bounds = area.current?.getBoundingClientRect();
    const sprite = button.current;
    if (!visit || !bounds || !sprite) {
      setVisitPosition(null);
      return;
    }
    setVisitPosition({
      x: clamp((visit.x - bounds.left - sprite.offsetWidth / 2) / Math.max(1, bounds.width - sprite.offsetWidth)),
      y: clamp((visit.y - bounds.top) / Math.max(1, bounds.height - sprite.offsetHeight)),
    });
  }, [visit]);

  const visiting = !!visit && visit !== dismissedVisit && !!visitPosition && !open;
  const shownPosition = visiting && visitPosition ? visitPosition : position;

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (visiting) {
      setPosition(shownPosition);
      setDismissedVisit(visit);
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      x: event.clientX, y: event.clientY,
      startX: shownPosition.x, startY: shownPosition.y,
      lastX: event.clientX, lastY: event.clientY,
      moved: false,
    };
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const x = event.clientX - pointer.x;
    const y = event.clientY - pointer.y;
    if (!pointer.moved && Math.hypot(x, y) < 6) return;
    pointer.moved = true;
    const dx = event.clientX - pointer.lastX;
    const dy = event.clientY - pointer.lastY;
    if (Math.hypot(dx, dy) >= 3) {
      setDirection(directionOf(dx, dy));
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
    }
    const bounds = area.current!.getBoundingClientRect();
    setPosition({
      x: clamp(pointer.startX + x / Math.max(1, bounds.width - event.currentTarget.offsetWidth)),
      y: clamp(pointer.startY + y / Math.max(1, bounds.height - event.currentTarget.offsetHeight)),
    });
  };

  return (
    <div className="pip-guide-area" ref={area} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        event.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }
    }}>
      <div className="pip-guide-anchor" data-visiting={visiting} data-torch={visiting && visit?.torch === true} style={{
        left: `${shownPosition.x * 100}%`,
        top: `${shownPosition.y * 100}%`,
        transform: `translate(${-shownPosition.x * 100}%, ${-shownPosition.y * 100}%)`,
      }} data-side={shownPosition.x > 0.5 ? "right" : "left"} data-height={shownPosition.y > 0.5 ? "lower" : "upper"}>
        <button
          ref={button}
          type="button"
          className="pip-guide-button"
          data-facing={direction}
          aria-expanded={open}
          aria-controls={panelId}
          aria-describedby={moveHintId}
          aria-label="Pip, workshop guide"
          onPointerDown={start}
          onPointerMove={move}
          onPointerCancel={() => { drag.current = null; }}
          onClick={(event) => {
            const moved = drag.current?.moved;
            drag.current = null;
            if (event.detail === 0 || !moved) setOpen((visible) => !visible);
          }}
          onKeyDown={(event) => {
            const delta: readonly [number, number] | undefined = arrowSteps[event.key];
            if (!delta) return;
            event.preventDefault();
            if (visiting) setDismissedVisit(visit);
            setDirection(directionOf(...delta));
            setPosition({ x: clamp(shownPosition.x + delta[0] * 0.06), y: clamp(shownPosition.y + delta[1] * 0.06) });
          }}
        >
          <span className="pip-direction" aria-hidden="true">
            <span className="pip-figure"><img src="/brand/pip-body.png" width="56" height="56" alt="" draggable={false} /></span>
          </span>
          {visiting && visit?.torch && <span className="pip-torch" aria-hidden="true" />}
          <span className="pip-guide-label">Pip</span>
        </button>
        <span id={moveHintId} hidden>Drag Pip or use the arrow keys to move. Activate Pip to open the workshop guide.</span>
        <section className="pip-guide-panel" id={panelId} hidden={!open} aria-label="Workshop guide">
          <p>Hi, I&apos;m Pip. Click the lamp beside the desk to change the theme, or pick a spot to explore.</p>
          <nav aria-label="Workshop shortcuts">
            <button type="button" className="btn" onClick={() => {
              setOpen(false);
              bootComputer("flappy-pip");
            }}>Play Flappy Pip</button>
            <button type="button" className="btn" onClick={() => {
              setOpen(false);
              bootComputer("terminal");
            }}>Open terminal</button>
            {destinations.map(([id, label]) => (
              <button type="button" key={id} className="btn" onClick={() => {
                onRoomInteraction(id);
                setOpen(false);
                button.current?.focus();
              }}>{label}</button>
            ))}
          </nav>
        </section>
      </div>
    </div>
  );
}
