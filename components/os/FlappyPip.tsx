"use client";

import { useEffect, useId, useRef, useState } from "react";
import { advanceFlight, COURSE_HEIGHT, COURSE_WIDTH, GATE_WIDTH, flap, gateOpening, PIP_X, startFlight, TRACK_HEIGHT, type Flight } from "@/lib/flappyPip";

type Phase = "ready" | "running" | "paused" | "over";
const BEST_KEY = "chrisos.flappy-pip.best";

function drawCourse(ctx: CanvasRenderingContext2D, flight: Flight, pip: HTMLImageElement | null) {
  ctx.fillStyle = "#101b2c";
  ctx.fillRect(0, 0, COURSE_WIDTH, COURSE_HEIGHT);
  ctx.fillStyle = "#172a40";
  const offset = Math.floor(flight.elapsed * 16) % 40;
  for (let x = -offset; x < COURSE_WIDTH; x += 40) {
    ctx.fillRect(x, 14, 1, 150);
    ctx.fillRect(x + 4, 113, 24, 51);
    ctx.fillRect(x + 8, 118, 16, 2);
    ctx.fillRect(x + 8, 123, 16, 2);
    ctx.fillRect(x + 8, 128, 16, 2);
  }

  ctx.fillStyle = "#29465b";
  ctx.fillRect(0, 0, COURSE_WIDTH, 3);
  ctx.fillRect(0, TRACK_HEIGHT, COURSE_WIDTH, COURSE_HEIGHT - TRACK_HEIGHT);
  ctx.fillStyle = "#665843";
  ctx.fillRect(0, TRACK_HEIGHT + 3, COURSE_WIDTH, 2);
  for (let x = -offset; x < COURSE_WIDTH; x += 40) {
    ctx.fillStyle = "#f3ba5c";
    ctx.fillRect(x + 5, TRACK_HEIGHT + 3, 10, 2);
  }

  for (const gate of flight.gates) {
    const { top, bottom, center } = gateOpening(gate, flight.elapsed);
    const x = Math.round(gate.x);
    const upperEdge = Math.round(top);
    const lowerEdge = Math.round(bottom);
    ctx.fillStyle = "#2d535e";
    ctx.fillRect(x, 0, GATE_WIDTH, upperEdge);
    ctx.fillRect(x, lowerEdge, GATE_WIDTH, TRACK_HEIGHT - lowerEdge);
    ctx.fillStyle = "#447c83";
    for (let y = 7; y < upperEdge - 4; y += 7) ctx.fillRect(x + 3, y, 16, 2);
    for (let y = lowerEdge + 6; y < TRACK_HEIGHT; y += 7) ctx.fillRect(x + 3, y, 16, 2);
    ctx.fillStyle = "#e4ae55";
    ctx.fillRect(x, upperEdge - 4, GATE_WIDTH, 4);
    ctx.fillRect(x, lowerEdge, GATE_WIDTH, 4);

    if (gate.spark) {
      const sparkX = x + GATE_WIDTH / 2;
      const sparkY = Math.round(center);
      ctx.fillStyle = "#ffd26e";
      ctx.fillRect(sparkX - 1, sparkY - 5, 3, 11);
      ctx.fillRect(sparkX - 5, sparkY - 1, 11, 3);
      ctx.fillStyle = "#fff4b8";
      ctx.fillRect(sparkX - 1, sparkY - 1, 3, 3);
    }
  }

  const y = Math.round(flight.y);
  if (pip?.naturalWidth) {
    ctx.drawImage(pip, PIP_X - 13, y - 11, 26, 26);
  } else {
    ctx.fillStyle = "#5ba2ed";
    ctx.fillRect(PIP_X - 7, y - 7, 14, 14);
  }
  ctx.fillStyle = "#c5e1fb";
  ctx.fillRect(PIP_X, y - 3, 2, 4);
  ctx.fillRect(PIP_X + 5, y - 3, 2, 4);
}

export default function FlappyPip() {
  const helpId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLButtonElement>(null);
  const flight = useRef<Flight | null>(null);
  const phaseRef = useRef<Phase>("ready");
  const pip = useRef<HTMLImageElement | null>(null);
  const bestRef = useRef(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const setFlightPhase = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    flight.current = startFlight();

    try {
      const record = Number(localStorage.getItem(BEST_KEY));
      if (Number.isSafeInteger(record) && record > 0) {
        bestRef.current = record;
        setBest(record);
      }
    } catch {
      // The game can keep a best score in memory when storage is disabled.
    }

    const image = new Image();
    pip.current = image;
    image.onload = () => {
      if (flight.current) drawCourse(ctx, flight.current, image);
    };
    image.src = "/brand/pip-body.png";
    drawCourse(ctx, flight.current, image);

    const pauseOnLeave = () => {
      if (phaseRef.current === "running") setFlightPhase("paused");
    };
    const pauseWhenHidden = () => {
      if (document.hidden) pauseOnLeave();
    };
    window.addEventListener("blur", pauseOnLeave);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      window.removeEventListener("blur", pauseOnLeave);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      image.onload = null;
    };
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let last: number | undefined;
    let frame = 0;
    const tick = (now: number) => {
      const active = flight.current;
      if (!active || phaseRef.current !== "running") return;
      const previousScore = active.score;
      const flying = advanceFlight(active, Math.min(0.034, (now - (last ?? now)) / 1000));
      last = now;
      if (previousScore !== active.score) setScore(active.score);
      drawCourse(ctx, active, pip.current);

      if (!flying) {
        if (active.score > bestRef.current) {
          bestRef.current = active.score;
          setBest(active.score);
          try {
            localStorage.setItem(BEST_KEY, String(active.score));
          } catch {
            // Continue with the in-memory score.
          }
        }
        setFlightPhase("over");
        return;
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const fly = () => {
    if (phaseRef.current === "ready" || phaseRef.current === "over") {
      flight.current = startFlight();
      setScore(0);
    }
    if (!flight.current) return;
    flap(flight.current);
    setFlightPhase("running");
  };

  const action = {
    ready: "Start game",
    running: "Flap",
    paused: "Resume flight",
    over: "Fly again",
  }[phase];

  return (
    <div
      className="app flappy-pip"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && phaseRef.current === "running") {
          setFlightPhase("paused");
        }
      }}
    >
      <div className="flappy-score">
        <span>Score <b>{score}</b></span>
        <span>Best <b>{Math.max(score, best)}</b></span>
      </div>
      <button
        ref={surface}
        type="button"
        className="flappy-flight"
        onClick={fly}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
          if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!event.repeat) fly();
          }
        }}
        aria-label={action}
        aria-describedby={helpId}
      >
        <canvas ref={canvas} width={COURSE_WIDTH} height={COURSE_HEIGHT} aria-hidden="true" />
        {phase !== "running" && (
          <span className="flappy-overlay">
            <span className="flappy-card">
              {phase === "over" && <span>Flight over · Score {score}</span>}
              {phase === "paused" && <span>Paused</span>}
              <strong>{action}</strong>
            </span>
          </span>
        )}
      </button>
      <div className="flappy-controls">
        <p id={helpId}>Tap, click, or press Space on the course to flap. Fly through shutters and collect sparks.</p>
        <button type="button" className="btn" disabled={phase === "ready" || phase === "over"} onClick={() => {
          if (phaseRef.current === "running") {
            setFlightPhase("paused");
          } else {
            surface.current?.focus({ preventScroll: true });
            setFlightPhase("running");
          }
        }}>{phase === "paused" ? "Resume" : "Pause"}</button>
      </div>
      <span className="flappy-status" role="status">{phase === "over" ? `Flight over. Score ${score}. Best ${best}.` : phase === "paused" ? "Flight paused." : ""}</span>
    </div>
  );
}
