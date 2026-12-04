"use client";

import { useEffect, useRef, useState } from "react";
import { person, roles, specs, featured, projects, tools, skillGroups, timeline } from "@/lib/content";
import type { AppId } from "@/lib/state";
import { toggleLight } from "@/lib/light";
import { PixelIcon } from "./icons";

export type Ctx = { open: (app: AppId, data?: number) => void; close: () => void; count: number; shutdown: () => void };

const interests = [
  "Cars",
  "Kiteboarding",
  "Surfing",
  "Rock climbing",
  "Bodybuilding",
  "Hiking",
  "Cybersecurity projects",
  "Motorbikes",
];

export function Interests() {
  return (
    <div className="app">
      <aside className="kite-forecast" aria-label="Fictional kiteboarding forecast">
        <p className="big">Cape Town · Wind’s up</p>
        <p>Laptop can wait.</p>
        <small>Workshop forecast · fictional</small>
      </aside>
      <ul className="pillars" role="list">
        {interests.map((interest) => <li key={interest}>{interest}</li>)}
      </ul>
    </div>
  );
}

// A segmented bar drawn with square cells
function Bar({ value, cells = 12 }: { value: number; cells?: number }) {
  const on = Math.round(value * cells);
  return (
    <span className="bar" aria-hidden="true">
      {Array.from({ length: cells }).map((_, i) => (
        <i key={i} className={i < on ? "on" : ""} />
      ))}
    </span>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* README: the welcome file                                              */
/* ------------------------------------------------------------------ */

// Welcome window shown when the computer boots
export function Readme({ ctx }: { ctx: Ctx }) {
  return (
    <div className="app readme">
      <p className="big">WELCOME TO CHRISOS</p>
      <p>
        Hi, I&apos;m <b>{person.name}</b>: Full-Stack Technical Solutions Architect at Inhouse and Founder &amp; MD of
        Nimbrial, in Cape Town.
      </p>
      <p>Everything I build lives on this machine. Double-click... or just click an icon. Drag windows by their title bars.</p>
      <section aria-labelledby="readme-stack">
        <h2 className="big" id="readme-stack">MY TECH STACK</h2>
        {skillGroups.slice(0, 4).map(({ label, items }) => (
          <p key={label}><b>{label}</b> &middot; {items.join(", ")}</p>
        ))}
      </section>
      <div className="btn-row">
        <button className="btn" onClick={() => ctx.open("projects")}>PROJECTS</button>
        <button className="btn" onClick={() => ctx.open("ida")}>IDA</button>
        <button className="btn" onClick={() => ctx.open("about")}>ABOUT</button>
        <button className="btn" onClick={() => ctx.open("terminal")}>TERMINAL</button>
        <button className="btn" onClick={() => ctx.open("flappy-pip")}>FLAPPY PIP</button>
      </div>
      <p className="dim">TIP: type &quot;help&quot; in the terminal. Open Pip for help exploring. Shut down from the ChrisOS menu to return to the room.</p>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Projects                                                              */
/* ------------------------------------------------------------------ */

// File browser listing every project
export function Projects({ ctx }: { ctx: Ctx }) {
  return (
    <div className="app">
      <div className="pathbar">{"C:\\WORKSHOP\\PROJECTS"} · {projects.length} FILES</div>
      <div className="files">
        {projects.map((p, i) => (
          <button key={p.id} className="file" onClick={() => ctx.open("project", i)} title={p.name}>
            <PixelIcon name={p.group === "Work" ? "blueprint" : p.group === "R&D" ? "terminal" : "doc"} size={36} />
            <span>{p.short.toUpperCase().replace(/ /g, "_")}.PRJ</span>
          </button>
        ))}
      </div>
      <div className="status-row">
        <span>WORK 2</span>
        <span>CLIENT 1</span>
        <span>UNI 6</span>
        <span>R&amp;D 1</span>
      </div>
    </div>
  );
}
//-----------//

// One project, laid out like a catalogue card
export function Project({ ctx, index }: { ctx: Ctx; index: number }) {
  const p = projects[index];
  return (
    <div className="app project">
      <div className="card-head">
        <PixelIcon name={p.group === "Work" ? "blueprint" : "doc"} size={48} />
        <div>
          <p className="big">{p.name}</p>
          <p className="dim">
            {p.code} · {p.group.toUpperCase()}
          </p>
        </div>
      </div>
      <p>{p.summary}</p>
      <dl>
        <dt>ROLE:</dt>
        <dd>{p.role}</dd>
        <dt>STACK:</dt>
        <dd>{p.stack.join(", ")}</dd>
        <dt>CONTEXT:</dt>
        <dd>{p.context}</dd>
      </dl>
      <ul>
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="btn-row">
        <button className="btn" onClick={() => ctx.open("project", (index + projects.length - 1) % projects.length)}>
          ◀ PREV
        </button>
        <button className="btn" onClick={() => ctx.open("project", (index + 1) % projects.length)}>
          NEXT ▶
        </button>
        {p.links?.map((l) => (
          <a key={l.href} className="btn fill" href={l.href} target="_blank" rel="noreferrer">
            {l.label.toUpperCase()} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* IDA                                                                    */
/* ------------------------------------------------------------------ */

const idaLayers = [
  { id: "team", label: "Studio team", subtitle: "Designers · Managers · Directors", detail: "The studio’s day-to-day work informed which workflows IDA needed to support." },
  { id: "interface", label: "IDA interface", subtitle: "Daily workflows", detail: "The screens turn the studio’s workflows into tools designers and managers can use day to day." },
  { id: "application", label: "Application layer", subtitle: "Rules · Integrations", detail: "The application layer translates studio processes into software rules and connects the interface to the data it needs." },
  { id: "ai", label: "AI assist", subtitle: "Exploration", detail: "I evaluated possible AI integrations for the directors, with a focus on least-privilege access, hardening, and risk trade-offs." },
  { id: "database", label: "Database", subtitle: "Schema · Operational data", detail: "I own the schema design and how the application reads and writes the studio’s operational data." },
] as const;

export function Ida() {
  const [selected, setSelected] = useState<(typeof idaLayers)[number]>(idaLayers[1]);
  return (
    <div className="app ida">
      <h2 className="big">IDA · Inhouse Management System</h2>
      <p>Explore how the studio team, workflows, and data fit together.</p>
      <div className="ida-diagram" role="group" aria-label="IDA architecture layers">
        {idaLayers.map((layer) => (
          <button
            key={layer.id}
            type="button"
            className={`ida-node ida-node-${layer.id}`}
            aria-pressed={selected.id === layer.id}
            onClick={() => setSelected(layer)}
          >
            <strong>{layer.label}</strong>
            <span>{layer.subtitle}</span>
          </button>
        ))}
      </div>
      <div className="ida-detail" aria-live="polite">
        <h3>{selected.label}</h3>
        <p>{selected.detail}</p>
      </div>
      <dl className="ida-case">
        <div>
          <dt>The problem</dt>
          <dd>The studio needed internal tools that reflected how its designers and managers actually worked.</dd>
        </div>
        <div>
          <dt>What I owned</dt>
          <dd>{featured.pillars[0].body} I led the architecture and translated studio workflows into internal tooling.</dd>
        </div>
        <div>
          <dt>The outcome</dt>
          <dd>IDA is running in production. I’m working with the studio lead to drive daily adoption with designers and managers.</dd>
        </div>
      </dl>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Stack                                                                  */
/* ------------------------------------------------------------------ */

// The tool wall: each tool and what it stands for, then the full stack
export function Stack() {
  return (
    <div className="app">
      <p className="dim">EVERY TOOL ON THE WORKSHOP WALL STANDS FOR PART OF THE STACK.</p>
      <table className="tbl">
        <tbody>
          {tools.map((t) => (
            <tr key={t.id}>
              <td className="b">{t.tech}</td>
              <td className="dim">{t.name.toUpperCase()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {skillGroups.map((g) => (
        <fieldset key={g.label} className="group">
          <legend>{g.label.toUpperCase()}</legend>
          <div className="chips">
            {g.items.map((it) => (
              <span key={it} className="chip">
                {it}
              </span>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* About                                                                  */
/* ------------------------------------------------------------------ */

// Who Christopher is, with roles and counted stats
export function About({ ctx }: { ctx: Ctx }) {
  return (
    <div className="app">
      <div className="card-head">
        <PixelIcon name="card" size={48} />
        <div>
          <p className="big">{person.fullName.toUpperCase()}</p>
          <p className="dim">{person.location.toUpperCase()}</p>
        </div>
      </div>
      <p>
        I design and build end-to-end systems across web, mobile, API and cloud, with a security-first approach. BCIS
        graduate in Application Development, Emeris College Newlands.
      </p>
      {roles.map((r) => (
        <fieldset key={r.title} className="group">
          <legend>
            {r.tag.toUpperCase()} · {r.period.toUpperCase()}
          </legend>
          <b>{r.title}</b>
          <p className="dim">{r.org.toUpperCase()}</p>
          <p>{r.body}</p>
        </fieldset>
      ))}
      <table className="tbl">
        <tbody>
          {specs.map((s) => (
            <tr key={s.label}>
              <td>{s.label.toUpperCase()}</td>
              <td className="b">{String(s.value).padStart(2, "0")}</td>
              <td>
                <Bar value={s.value / 12} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="btn-row">
        <button className="btn" onClick={() => ctx.open("contact")}>CONTACT</button>
        <a className="btn" href={person.nimbrial} target="_blank" rel="noreferrer">
          NIMBRIAL ↗
        </a>
      </div>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Timeline                                                               */
/* ------------------------------------------------------------------ */

// Career so far, newest at the bottom
export function Timeline() {
  return (
    <div className="app">
      <ol className="road">
        {timeline.map((t) => (
          <li key={t.title}>
            <span className="tag">{t.year}</span>
            <b>{t.title}</b>
            <span className="dim">{t.org.toUpperCase()}</span>
            <p>{t.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Contact                                                                */
/* ------------------------------------------------------------------ */

// A dialog-style contact form that hands the message to the visitor's mail app
export function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Hello from ${name || "your portfolio"}`);
    const body = encodeURIComponent(msg);
    window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`;
  };
  return (
    <form className="app contact" onSubmit={send}>
      <p>DROP ME A LINE. THIS OPENS YOUR MAIL APP WITH THE MESSAGE READY.</p>
      <label>
        <span>NAME</span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label>
        <span>MESSAGE</span>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} />
      </label>
      <div className="btn-row">
        <button className="btn fill" type="submit">
          SEND
        </button>
        <button className="btn" type="button" onClick={() => (setName(""), setMsg(""))}>
          CLEAR
        </button>
      </div>
      <table className="tbl">
        <tbody>
          <tr>
            <td>EMAIL</td>
            <td>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </td>
          </tr>
          <tr>
            <td>GITHUB</td>
            <td>
              <a href={person.github} target="_blank" rel="noreferrer">
                @{person.githubHandle}
              </a>
            </td>
          </tr>
          <tr>
            <td>LINKEDIN</td>
            <td>
              <a href={person.linkedin} target="_blank" rel="noreferrer">
                CHRISTOPHER GRAHAM
              </a>
            </td>
          </tr>
          <tr>
            <td>NIMBRIAL</td>
            <td>
              <a href={person.nimbrial} target="_blank" rel="noreferrer">
                NIMBRIAL.NET
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Terminal                                                               */
/* ------------------------------------------------------------------ */

const APPS: AppId[] = ["projects", "ida", "stack", "about", "timeline", "contact", "monitor", "readme", "flappy-pip", "workshop-lab"];

// A small working shell for poking around the portfolio
export function Terminal({ ctx }: { ctx: Ctx }) {
  const [lines, setLines] = useState<string[]>(["CHRISOS SHELL 2.6", 'TYPE "HELP" FOR COMMANDS.', ""]);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  // Runs one command and returns its output lines
  const run = (raw: string): string[] => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch ((cmd || "").toLowerCase()) {
      case "":
        return [];
      case "help":
        return [
          "WHOAMI        WHO BUILT THIS",
          "LS            LIST PROJECTS",
          "CAT <N>       SHOW PROJECT N (1-10)",
          "OPEN <APP>    " + APPS.join(" ").toUpperCase(),
          "STACK         LIST MY TOOLS",
          "CONTACT       HOW TO REACH ME",
          "LIGHTS        FLIP THE WORKSHOP LAMP",
          "CLEAR / EXIT",
        ];
      case "whoami":
        return [person.fullName.toUpperCase(), "FULL-STACK TECHNICAL SOLUTIONS ARCHITECT @ INHOUSE", "FOUNDER & MD @ NIMBRIAL", person.location.toUpperCase()];
      case "ls":
      case "dir":
        return projects.map((p, i) => `${String(i + 1).padStart(2, " ")}  ${p.short.toUpperCase().padEnd(16, " ")} ${p.group.toUpperCase()}`);
      case "cat": {
        const n = parseInt(arg, 10) - 1;
        const p = projects[n];
        if (!p) return ["USAGE: CAT <1-10>"];
        ctx.open("project", n);
        return [p.name.toUpperCase(), p.summary, "STACK: " + p.stack.join(", ")];
      }
      case "open":
      case "run": {
        const app = APPS.find((a) => a === arg);
        if (!app) return ["UNKNOWN APP. TRY: " + APPS.join(" ").toUpperCase()];
        ctx.open(app);
        return ["OPENING " + app.toUpperCase() + "..."];
      }
      case "stack":
        return tools.map((t) => `${t.tech.toUpperCase().padEnd(20, " ")} ${t.name.toUpperCase()}`);
      case "contact":
        return ["EMAIL    " + person.email, "GITHUB   github.com/" + person.githubHandle, "LINKEDIN " + person.linkedin.replace("https://www.", "")];
      case "lights":
        toggleLight();
        return ["*CLICK*"];
      case "sudo":
        return ["NICE TRY. THIS INCIDENT WILL BE REPORTED TO THE SAKURA TREE."];
      case "exit":
        ctx.close();
        return [];
      case "shutdown":
        ctx.shutdown();
        return [];
      default:
        return [`'${cmd}' IS NOT RECOGNISED. TYPE HELP.`];
    }
  };
  //-----------//

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toLowerCase() === "clear") {
      setLines([]);
    } else {
      const output = run(input);
      setLines((l) => [...l, "C:\\> " + input, ...output, ""]);
    }
    if (input.trim()) setHist((h) => [...h, input]);
    setHi(-1);
    setInput("");
  };

  return (
    <div className="app terminal" onClick={() => field.current?.focus()}>
      {lines.map((l, i) => (
        <div key={i} className="tline">
          {l || "\u00a0"}
        </div>
      ))}
      <form onSubmit={submit} className="tline prompt">
        <span>C:\&gt;&nbsp;</span>
        <input
          ref={field}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && hist.length) {
              const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1);
              setHi(n);
              setInput(hist[n]);
            }
          }}
          autoFocus
          spellCheck={false}
          aria-label="Terminal input"
        />
      </form>
      <div ref={end} />
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Monitor                                                                */
/* ------------------------------------------------------------------ */

// Live system monitor for the site itself: real frame rate and open windows
export function Monitor({ ctx }: { ctx: Ctx }) {
  const fpsCanvas = useRef<HTMLCanvasElement>(null);
  const [fps, setFps] = useState(0);
  const [heap, setHeap] = useState<number | null>(null);
  useEffect(() => {
    const c = fpsCanvas.current!;
    const g = c.getContext("2d")!;
    const hist: number[] = [];
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames++;
      if (now - last >= 500) {
        const f = Math.round((frames * 1000) / (now - last));
        frames = 0;
        last = now;
        setFps(f);
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        if (mem) setHeap(Math.round(mem.usedJSHeapSize / 1048576));
        hist.push(Math.min(60, f));
        if (hist.length > 60) hist.shift();
        g.clearRect(0, 0, c.width, c.height);
        g.fillStyle = "currentColor";
        const style = getComputedStyle(c);
        g.fillStyle = style.color;
        hist.forEach((v, i) => {
          const h = Math.round((v / 60) * (c.height - 2));
          g.fillRect(c.width - (hist.length - i) * 2, c.height - h, 2, 2);
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="app monitor">
      <fieldset className="group">
        <legend>FRAME RATE · {fps} FPS</legend>
        <canvas ref={fpsCanvas} width={120} height={50} className="graph" />
      </fieldset>
      <div className="two">
        <fieldset className="group">
          <legend>TOTALS</legend>
          <table className="tbl">
            <tbody>
              <tr>
                <td>WINDOWS</td>
                <td className="b">{ctx.count}</td>
              </tr>
              <tr>
                <td>PROJECTS</td>
                <td className="b">{projects.length}</td>
              </tr>
              <tr>
                <td>TOOLS</td>
                <td className="b">{tools.length}</td>
              </tr>
            </tbody>
          </table>
        </fieldset>
        <fieldset className="group">
          <legend>MEMORY</legend>
          <table className="tbl">
            <tbody>
              <tr>
                <td>JS HEAP</td>
                <td className="b">{heap === null ? "N/A" : `${heap} MB`}</td>
              </tr>
              <tr>
                <td>PIXELS</td>
                <td className="b">400×260</td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </div>
    </div>
  );
}
//-----------//

/* ------------------------------------------------------------------ */
/* Trash                                                                  */
/* ------------------------------------------------------------------ */

// Error dialog easter egg
export function Trash({ ctx }: { ctx: Ctx }) {
  const [tries, setTries] = useState(0);
  return (
    <div className="app error">
      <div className="err-row">
        <span className="err-x">
          <PixelIcon name="close" size={28} />
        </span>
        <p>{tries < 2 ? "TRASH IS EMPTY. CHRISTOPHER DOESN'T THROW WORK AWAY." : "STILL EMPTY. EVERY BUILD GETS SHIPPED OR REFACTORED."}</p>
      </div>
      <div className="btn-row center">
        <button className="btn" onClick={() => setTries((t) => t + 1)}>RETRY</button>
        <button className="btn" onClick={ctx.close}>CANCEL</button>
      </div>
    </div>
  );
}
//-----------//
