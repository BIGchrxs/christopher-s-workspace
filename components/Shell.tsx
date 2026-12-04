"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { animate } from "animejs";
import { W, H } from "@/lib/pixel/room";
import { iso } from "@/lib/pixel/raster";
import { useStore, bootComputer } from "@/lib/state";
import { toggleLight } from "@/lib/light";
import RoomCanvas from "./room/RoomCanvas";
import PipGuide from "./room/PipGuide";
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
  const hint = useStore((s) => s.hint);
  const [roomVisible, setRoomVisible] = useState(false);
  const journey = useRef<HTMLDivElement>(null);
  const roomHeading = useRef<HTMLHeadingElement>(null);
  const focusOnReveal = useRef(false);
  const [scale, setScale] = useState(3);
  const [showOS, setShowOS] = useState(false);
  const hasBooted = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);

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
      const progress = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / distance));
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
  }, []);

  const enterRoom = () => {
    const track = journey.current!;
    focusOnReveal.current = true;
    window.scrollTo({
      top: track.getBoundingClientRect().top + scrollY + track.offsetHeight - track.firstElementChild!.clientHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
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

  // Zooms into the monitor on boot, and back out on shutdown
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const [sx, sy] = iso(26, 61, 48);
    el.style.transformOrigin = `${(sx / W) * 100}% ${(sy / H) * 100}%`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transform = "";
      el.style.opacity = mode === "os" ? "0" : "1";
      setShowOS(mode === "os");
      return;
    }
    if (mode === "os") {
      hasBooted.current = true;
      const transition = animate(el, {
        scale: [1, 7],
        opacity: [1, 1, 0],
        duration: 700,
        ease: "inQuad",
        onComplete: () => setShowOS(true),
      });
      return () => { transition.cancel(); };
    }
    setShowOS(false);
    if (!hasBooted.current) return;
    const transition = animate(el, { scale: [3, 1], opacity: [0, 1], duration: 600, ease: "outQuad" });
    return () => { transition.cancel(); };
  }, [mode]);

  return (
    <>
      <div className="room-journey" ref={journey}>
        <div className="room-viewport" data-revealed={roomVisible}>
          <section className="welcome-face" inert={roomVisible} aria-labelledby="welcome-title">
            <div className="welcome-content">
              <p className="welcome-kicker">CHRISTOPHER GRAHAM &middot; PORTFOLIO</p>
              <h1 id="welcome-title">Welcome to<br />my workshop.</h1>
              <p>Explore the projects, tools and ideas behind my work.</p>
              <button className="px-btn fill welcome-enter" onClick={enterRoom}>
                Enter the room <span aria-hidden="true">&darr;</span>
              </button>
            </div>
          </section>
          <div className="shell room-face is-ready" inert={!roomVisible || mode === "os"}>
            <header className="hud-top">
              <div className="brand">
                <PixelIcon name="ghost" size={22} />
                <div>
                  <h2 ref={roomHeading} tabIndex={-1}>CHRISTOPHER&apos;S WORKSHOP</h2>
                  <p>FULL-STACK SOLUTIONS ARCHITECT · FOUNDER OF NIMBRIAL · CAPE TOWN</p>
                </div>
              </div>
              <div className="hud-actions">
                <button className={`px-btn ${light ? "on" : ""}`} onClick={toggleLight} aria-pressed={light}>
                  <PixelIcon name="lamp" size={16} /> {light ? "LIGHTS ON" : "LIGHTS OFF"}
                </button>
                <button className="px-btn fill" onClick={() => bootComputer(null)}>
                  <PixelIcon name="monitor" size={16} /> BOOT PC
                </button>
              </div>
            </header>

            <main className="stage-wrap">
              <div className="stage" ref={stage}>
                <RoomCanvas scale={scale} />
              </div>
            </main>

            {roomVisible && <PipGuide />}
          </div>
        </div>
      </div>
      <div className={`tooltip ${hint && roomVisible && mode === "room" ? "on" : ""}`} ref={tip} aria-hidden="true">
        {hint?.toUpperCase()}
      </div>
      {showOS && mode === "os" && <OS />}
    </>
  );
}
