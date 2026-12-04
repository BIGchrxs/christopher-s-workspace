"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { person, projects } from "@/lib/content";
import { getState, setState, useStore, type AppId } from "@/lib/state";
import FlappyPip from "./FlappyPip";
import { toggleLight } from "@/lib/light";
import { PixelIcon, type IconName } from "./icons";
import { Readme, Projects, Project, Ida, Stack, About, Timeline, Contact, Interests, Terminal, Monitor, Trash, type Ctx } from "./apps";

type Win = { key: string; app: AppId; data?: number; x: number; y: number; z: number };

const META: Record<AppId, { title: string; icon: IconName; w: number }> = {
  "flappy-pip": { title: "FLAPPY PIP", icon: "ghost", w: 456 },
  interests: { title: "HOBBIES & INTERESTS", icon: "card", w: 380 },
  pip: { title: "PIP ASSISTANT", icon: "ghost", w: 360 },
  readme: { title: "README.TXT", icon: "doc", w: 440 },
  projects: { title: "PROJECTS", icon: "folder", w: 520 },
  project: { title: "PROJECT", icon: "doc", w: 480 },
  ida: { title: "IDA.DWG", icon: "blueprint", w: 500 },
  stack: { title: "TOOL WALL", icon: "toolbox", w: 460 },
  about: { title: "ABOUT ME", icon: "card", w: 460 },
  timeline: { title: "CORKBOARD", icon: "calendar", w: 420 },
  contact: { title: "CONTACT", icon: "mail", w: 420 },
  terminal: { title: "TERMINAL", icon: "terminal", w: 520 },
  monitor: { title: "MONITOR", icon: "monitor", w: 380 },
  trash: { title: "ERROR", icon: "trash", w: 360 },
};

const DESK_LEFT: [AppId, string][] = [
  ["projects", "PROJECTS"],
  ["ida", "IDA"],
  ["stack", "TOOLS"],
  ["about", "ABOUT"],
  ["timeline", "TIMELINE"],
];
const DESK_RIGHT: [AppId, string][] = [
  ["flappy-pip", "FLAPPY PIP"],
  ["terminal", "TERMINAL"],
  ["monitor", "MONITOR"],
  ["contact", "CONTACT"],
  ["readme", "README"],
  ["trash", "TRASH"],
];

const BIOS = ["CHRIS-BIOS V2.6  (C) 2026 CHRISTOPHER'S WORKSHOP", "CPU: CAFFEINE-POWERED @ 4.20 GHZ", "MEMORY TEST: 640K OK", "DETECTING DRIVES... C:\\WORKSHOP", `LOADING ${projects.length} PROJECTS... OK`, "STARTING CHRISOS..."];

// Renders an app's contents
function AppBody({ win, ctx }: { win: Win; ctx: Ctx }) {
  switch (win.app) {
    case "flappy-pip":
      return <FlappyPip />;
    case "interests":
      return <Interests />;
    case "pip":
      return (
        <div className="app">
          <div className="pip-intro">
            <span className="pip-figure" aria-hidden="true"><img src="/brand/pip-body.png" width="56" height="56" alt="" /></span>
            <p>Hi, I&apos;m Pip, Nimbrial&apos;s assistant. I can show you around or take you through the workshop in Flappy Pip.</p>
          </div>
          <div className="pip-links">
            <button className="btn fill" onClick={() => ctx.open("flappy-pip")}>Play Flappy Pip</button>
            <button className="btn" onClick={() => ctx.open("projects")}>Browse projects</button>
            <button className="btn" onClick={() => ctx.open("about")}>About Christopher</button>
            <button className="btn" onClick={() => ctx.open("contact")}>Get in touch</button>
            <a className="btn" href={person.nimbrial} target="_blank" rel="noreferrer">Visit Nimbrial &#8599;</a>
          </div>
        </div>
      );
    case "readme":
      return <Readme ctx={ctx} />;
    case "projects":
      return <Projects ctx={ctx} />;
    case "project":
      return <Project ctx={ctx} index={win.data ?? 0} />;
    case "ida":
      return <Ida />;
    case "stack":
      return <Stack />;
    case "about":
      return <About ctx={ctx} />;
    case "timeline":
      return <Timeline />;
    case "contact":
      return <Contact />;
    case "terminal":
      return <Terminal ctx={ctx} />;
    case "monitor":
      return <Monitor ctx={ctx} />;
    case "trash":
      return <Trash ctx={ctx} />;
  }
}
//-----------//

// The ChrisOS desktop that boots inside the workshop computer
export default function OS() {
  const boot = useStore((s) => s.boot);
  const light = useStore((s) => s.light);
  const [phase, setPhase] = useState<"bios" | "desk" | "off">("bios");
  const [bios, setBios] = useState(0);
  const [wins, setWins] = useState<Win[]>([]);
  const [menu, setMenu] = useState(false);
  const [clock, setClock] = useState("");
  const z = useRef(10);
  const root = useRef<HTMLDivElement>(null);
  const narrow = typeof window !== "undefined" && innerWidth < 760;

  // Opens an app window, or focuses it if it is already open
  const open = useCallback((app: AppId, data?: number) => {
    const nextZ = ++z.current;
    setWins((ws) => {
      const key = app;
      const found = ws.find((w) => w.key === key);
      if (found) return ws.map((w) => (w.key === key ? { ...w, data, z: nextZ } : w));
      const n = ws.length;
      const vw = innerWidth;
      const vh = innerHeight;
      const w = Math.min(META[app].w, vw - 24);
      const x = narrow ? 12 : Math.min(vw - w - 20, 150 + n * 34);
      const y = narrow ? Math.min(vh * 0.3, 230) + n * 8 : Math.min(vh - 220, 56 + n * 30);
      return [...ws, { key, app, data, x, y, z: nextZ }];
    });
  }, [narrow]);
  //-----------//

  // Closes a window by key
  const close = useCallback((key: string) => setWins((ws) => ws.filter((w) => w.key !== key)), []);

  // Fades the desktop before returning to the room
  const shutdown = useCallback(() => {
    setMenu(false);
    setPhase("off");
    if (root.current && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      animate(root.current, {
        opacity: [1, 0],
        duration: 220,
        ease: "inQuad",
        onComplete: () => setState({ mode: "room", boot: null }),
      });
    else setState({ mode: "room", boot: null });
  }, []);
  //-----------//

  // BIOS text, then the desktop with the requested app open
  useEffect(() => {
    const timers = BIOS.map((_, i) => window.setTimeout(() => setBios(i + 1), 140 + i * 170));
    timers.push(
      window.setTimeout(() => {
        setPhase("desk");
        open("readme");
        if (boot && boot !== "readme") open(boot);
      }, 140 + BIOS.length * 170 + 300)
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Menu bar clock
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  // Esc closes the top window, or shuts down when none are open
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || getState().mode !== "os") return;
      if (!wins.length) {
        shutdown();
        return;
      }
      const top = wins.reduce((a, b) => (a.z > b.z ? a : b));
      close(top.key);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [close, shutdown, wins]);

  // Drags a window by its title bar
  const startDrag = (e: React.PointerEvent, key: string) => {
    if (narrow) return;
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    const w = wins.find((x) => x.key === key)!;
    const ox = e.clientX - w.x;
    const oy = e.clientY - w.y;
    z.current += 1;
    const zz = z.current;
    setWins((ws) => ws.map((x) => (x.key === key ? { ...x, z: zz } : x)));
    const move = (ev: PointerEvent) => {
      const nx = Math.max(-200, Math.min(innerWidth - 80, ev.clientX - ox));
      const ny = Math.max(30, Math.min(innerHeight - 40, ev.clientY - oy));
      setWins((ws) => ws.map((x) => (x.key === key ? { ...x, x: nx, y: ny } : x)));
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
  };
  //-----------//

  const focus = (key: string) => {
    z.current += 1;
    const zz = z.current;
    setWins((ws) => ws.map((x) => (x.key === key ? { ...x, z: zz } : x)));
  };

  const icon = ([app, label]: [AppId, string]) => (
    <button key={app} className="desk-icon" onClick={() => open(app)}>
      <PixelIcon name={META[app].icon} size={40} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="os" ref={root}>
      {phase === "bios" && (
        <div className="bios">
          {BIOS.slice(0, bios).map((l) => (
            <div key={l}>{l}</div>
          ))}
          <span className="caret" />
        </div>
      )}

      {phase !== "bios" && (
        <>
          <header className="menubar">
            <button className={`menu-root ${menu ? "on" : ""}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
              <PixelIcon name="ghost" size={16} /> CHRISOS
            </button>
            {!narrow && (
              <nav className="menu-items">
                <button onClick={() => open("projects")}>FILE</button>
                <button onClick={() => open("stack")}>TOOLS</button>
                <button onClick={() => open("monitor")}>VIEW</button>
                <button onClick={() => open("contact")}>CONTACT</button>
                <button onClick={() => open("readme")}>HELP</button>
              </nav>
            )}
            <span className="menu-right">
              <button onClick={toggleLight} className="menu-light">
                <PixelIcon name="lamp" size={14} /> {light ? "LIGHTS ON" : "LIGHTS OFF"}
              </button>
              <span>{clock}</span>
            </span>
            {menu && (
              <div className="dropdown" onMouseLeave={() => setMenu(false)}>
                <button onClick={() => (setMenu(false), open("about"))}>ABOUT CHRISTOPHER</button>
                <button onClick={() => (setMenu(false), toggleLight())}>{light ? "LIGHTS OFF" : "LIGHTS ON"}</button>
                <button onClick={() => (setMenu(false), setWins([]))}>CLOSE ALL WINDOWS</button>
                <hr />
                <button onClick={shutdown}>SHUT DOWN ▶ WORKSHOP</button>
              </div>
            )}
          </header>

          <div className="desktop">
            <div className="desk-col left">
              {DESK_LEFT.map(icon)}
              <a className="desk-icon" href={person.nimbrial} target="_blank" rel="noreferrer">
                <PixelIcon name="blueprint" size={40} />
                <span>NIMBRIAL &#8599;</span>
              </a>
            </div>
            <div className="desk-col right">
              {DESK_RIGHT.map(icon)}
              <button className="desk-icon" onClick={shutdown}>
                <PixelIcon name="power" size={40} />
                <span>SHUT DOWN</span>
              </button>
            </div>

            <button className="pip-assistant" onClick={() => open("pip")} aria-label="Open Pip assistant">
              <span className="pip-figure" aria-hidden="true">
                <img src="/brand/pip-body.png" width="56" height="56" alt="" />
              </span>
              <span>PIP</span>
            </button>

            {wins.map((w) => (
              <section
                key={w.key}
                className={`win win-${w.app}`}
                style={{ left: w.x, top: w.y, zIndex: w.z, maxHeight: narrow ? undefined : `calc(100vh - ${w.y + 16}px)`, width: Math.min(META[w.app].w, (typeof window !== "undefined" ? innerWidth : 1200) - 24) }}
                onPointerDown={() => focus(w.key)}
                role="dialog"
                aria-label={META[w.app].title}
              >
                <header className="title" onPointerDown={(e) => startDrag(e, w.key)}>
                  <span className="title-text">
                    {w.app === "project" ? `${projects[w.data ?? 0].short.toUpperCase()}.PRJ` : META[w.app].title}
                  </span>
                  <button className="x" onPointerDown={(e) => e.stopPropagation()} onClick={() => close(w.key)} aria-label="Close window">
                    <PixelIcon name="close" size={14} />
                  </button>
                </header>
                <div className="win-body">
                  <AppBody win={w} ctx={{ open, close: () => close(w.key), count: wins.length, shutdown }} />
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
//-----------//
