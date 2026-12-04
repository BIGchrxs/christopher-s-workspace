"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { animate } from "animejs";
import { W, H, OBJ } from "@/lib/pixel/room";
import { iso } from "@/lib/pixel/raster";
import { useStore, bootComputer } from "@/lib/state";
import RoomCanvas, { type PipVisit } from "./room/RoomCanvas";
import PipGuide from "./room/PipGuide";
import RoomPresets from "./room/RoomPresets";
import { PixelIcon } from "./os/icons";

const OS = dynamic(() => import("./os/OS"), { ssr: false });

// Picks the largest whole-number scale that fits, so pixels stay perfectly square
function fitScale() {
  const vw = innerWidth;
  const vh = innerHeight;
  const wide = vw > 760;
  const s = Math.floor(Math.min((vw - (wide ? 76 : 16)) / W, (vh - (wide ? 20 : 190)) / H));
  if (s >= 1 && wide) return s;
  // Phones: crop the empty canvas margins and let the room fill the width
  return Math.max(0.5, Math.min((vw - 8) / 316, (vh - 200) / 250));
}
//-----------//

// The page: the pixel workshop, its HUD, and the computer when it is booted
export default function Shell() {
  const mode = useStore((s) => s.mode);
  const light = useStore((s) => s.light);
  const preset = useStore((s) => s.roomPreset);
  const hint = useStore((s) => s.hint);
  const [keysTaken, setKeysTaken] = useState(false);
  const [roomVisible, setRoomVisible] = useState(false);
  const journey = useRef<HTMLDivElement>(null);
  const roomHeading = useRef<HTMLHeadingElement>(null);
  const focusOnReveal = useRef(false);
  const [scale, setScale] = useState(3);
  const [showOS, setShowOS] = useState(false);
  const camera = useRef<{ x: number; y: number; zoom: number } | null>(null);
  const [pipVisit, setPipVisit] = useState<PipVisit | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const roomInteraction = useRef<((id: number) => void) | null>(null);

  useEffect(() => {
    const on = () => setScale(fitScale());
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);

  useEffect(() => {
    const track = journey.current!;
    const viewport = track.firstElementChild!;
    const update = () => {
      const distance = Math.max(1, track.offsetHeight - viewport.clientHeight);
      const progress = keysTaken ? Math.max(0, Math.min(1, -track.getBoundingClientRect().top / distance)) : 0;
      track.style.setProperty("--turn", String(progress * 180) + "deg");
      setRoomVisible(progress >= 0.5);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [keysTaken]);

  const scrollIntoRoom = () => {
    const track = journey.current!;
    window.scrollTo({
      top: track.getBoundingClientRect().top + scrollY + track.offsetHeight - track.firstElementChild!.clientHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce), (max-width: 760px)").matches ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    if (!keysTaken || !focusOnReveal.current) return;
    const frame = requestAnimationFrame(scrollIntoRoom);
    return () => cancelAnimationFrame(frame);
  }, [keysTaken]);

  const takeKeys = () => {
    focusOnReveal.current = true;
    if (keysTaken) scrollIntoRoom();
    else setKeysTaken(true);
  };

  useEffect(() => {
    if (!roomVisible || !focusOnReveal.current) return;
    const focus = window.setTimeout(() => {
      roomHeading.current?.focus({ preventScroll: true });
      focusOnReveal.current = false;
    }, 100);
    return () => window.clearTimeout(focus);
  }, [roomVisible]);

  // Tooltip follows the pointer
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tip.current) tip.current.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`;
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);

  // The screen stays at the center of the camera as ChrisOS takes over.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transform = "";
      camera.current = null;
      setShowOS(mode === "os");
      return;
    }

    if (mode === "os") {
      el.style.transform = "";
      const [sx, sy] = iso(26, 61, 48);
      const rect = el.getBoundingClientRect();
      const x = window.innerWidth / 2 - (rect.left + rect.width * sx / W);
      const y = window.innerHeight / 2 - (rect.top + rect.height * sy / H);
      const zoom = Math.min(42, Math.max(window.innerWidth / (rect.width * 0.095), window.innerHeight / (rect.height * 0.12)));
      el.style.transformOrigin = `${sx / W * 100}% ${sy / H * 100}%`;
      camera.current = { x, y, zoom };
      const transition = animate(el, {
        translateX: [0, x],
        translateY: [0, y],
        scale: [1, zoom],
        delay: 120,
        duration: 540,
        ease: "inOutCubic",
        onComplete: () => setShowOS(true),
      });
      return () => { transition.cancel(); };
    }

    setShowOS(false);
    const previous = camera.current;
    if (!previous) return;
    const transition = animate(el, {
      translateX: [previous.x, 0],
      translateY: [previous.y, 0],
      scale: [previous.zoom, 1],
      duration: 520,
      ease: "outCubic",
      onComplete: () => { camera.current = null; },
    });
    return () => { transition.cancel(); };
  }, [mode]);

  return (
    <>
      <div className="room-journey" data-keys-taken={keysTaken} ref={journey}>
        <div className="room-viewport" data-revealed={roomVisible}>
          <section className="welcome-face" inert={roomVisible} aria-labelledby="welcome-title">
            <div className="welcome-content welcome-with-pip">
              <div className="welcome-pip-art" aria-hidden="true">
                <span className="pip-figure"><img src="/brand/pip-body.png" width="56" height="56" alt="" draggable={false} /></span>
              </div>
              <div className="welcome-pip-dialogue">
                <p className="welcome-kicker">Christopher Graham &middot; Portfolio</p>
                <h1 id="welcome-title">Hi, I&apos;m Pip!</h1>
                <p>Christopher left you the keys to his workshop. Come on in.</p>
              </div>
              <button type="button" className="px-btn fill welcome-enter welcome-keys" onClick={takeKeys}>
                <span className="welcome-key-icons" aria-hidden="true"><PixelIcon name="key" size={27} /><PixelIcon name="key" size={22} /></span>
                {keysTaken ? "Use the keys" : "Take the keys"}
              </button>
            </div>
          </section>
          <div className="shell room-face is-ready" data-preset={preset} inert={!roomVisible || mode === "os"}>
            <header className="hud-top">
              <div className="brand">
                <PixelIcon name="ghost" size={22} />
                <div>
                  <h2 ref={roomHeading} tabIndex={-1}>CHRISTOPHER&apos;S WORKSHOP</h2>
                  <p>FULL-STACK SOLUTIONS ARCHITECT · FOUNDER OF NIMBRIAL · CAPE TOWN</p>
                </div>
              </div>
              <div className="hud-actions">
                <RoomPresets active={roomVisible && mode === "room"} />
                <button className={`px-btn ${light ? "on" : ""}`} onClick={() => roomInteraction.current?.(OBJ.LAMP)} aria-pressed={light}>
                  <PixelIcon name="lamp" size={16} /> {light ? "LIGHTS ON" : "LIGHTS OFF"}
                </button>
                <button className="px-btn featured-project" onClick={() => bootComputer("ida")}>
                  <PixelIcon name="blueprint" size={16} /> Explore IDA
                </button>
                <button className="px-btn mobile-projects" onClick={() => bootComputer("projects")}>
                  <PixelIcon name="folder" size={16} /> Explore projects
                </button>
                <button className="px-btn fill" onClick={() => roomInteraction.current?.(OBJ.COMPUTER)}>
                  <PixelIcon name="monitor" size={16} /> BOOT PC
                </button>
              </div>
            </header>

            <main className="stage-wrap">
              <div className="room-arrival">
                <div className="stage" ref={stage}>
                  <RoomCanvas scale={scale} revealed={roomVisible} onPipVisit={setPipVisit} interactionRef={roomInteraction} />
                </div>
              </div>
            </main>

            {roomVisible && <PipGuide visit={pipVisit} onRoomInteraction={(id) => roomInteraction.current?.(id)} />}
          </div>
        </div>
      </div>
      <div className={`tooltip ${hint && roomVisible && mode === "room" ? "on" : ""}`} ref={tip} aria-hidden="true">
        {hint?.toUpperCase()}
      </div>
      {showOS && mode === "os" && <div className="os-entry"><OS /></div>}
    </>
  );
}
