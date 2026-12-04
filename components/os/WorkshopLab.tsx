"use client";

import { useEffect, useId, useRef, useState } from "react";

type Sample = { id: number; temperature: number };
const stations = [
  ["Sensor", "Creates a rack-temperature sample."],
  ["API", "Receives and validates the reading."],
  ["Storage", "Keeps a short history of readings."],
  ["Dashboard", "Updates the rack status and cooling signal."],
] as const;

function rackStatus(temperature: number) {
  if (temperature >= 34) return { label: "Critical", color: "red", cooling: true };
  if (temperature >= 28) return { label: "Watch", color: "amber", cooling: false };
  return { label: "Normal", color: "green", cooling: false };
}

export default function WorkshopLab() {
  const readingId = useId();
  const [temperature, setTemperature] = useState(24);
  const [step, setStep] = useState(-1);
  const [history, setHistory] = useState<Sample[]>([]);
  const [display, setDisplay] = useState<Sample | null>(null);
  const nextId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = step >= 0 && step < stations.length - 1;
  const rack = display ? rackStatus(display.temperature) : null;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;

    const sample = { id: ++nextId.current, temperature };
    const store = () => setHistory((previous) => [sample, ...previous].slice(0, 5));
    const show = () => {
      setDisplay(sample);
      setStep(3);
      timers.current = [];
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      store();
      show();
      return;
    }
    setStep(0);
    timers.current = [
      setTimeout(() => setStep(1), 300),
      setTimeout(() => { store(); setStep(2); }, 620),
      setTimeout(show, 940),
    ];
  };

  return (
    <div className="app workshop-lab">
      <h2 className="big">Smart-X sensor bench</h2>
      <p>Send a sample rack temperature through a simulated version of the Smart-X IoT Gateway.</p>
      <form className="lab-sensor" onSubmit={send}>
        <label htmlFor={readingId}>Rack temperature <output htmlFor={readingId}>{temperature} °C</output></label>
        <input id={readingId} type="range" min={16} max={45} value={temperature} onChange={(event) => setTemperature(event.currentTarget.valueAsNumber)} />
        <button className="btn fill" type="submit" disabled={busy}>{busy ? "Sending…" : "Send sample"}</button>
      </form>

      <ol className="lab-pipeline" aria-label="Sample pipeline">
        {stations.map(([name, detail], index) => (
          <li key={name} data-step={index === step ? "active" : index < step ? "done" : "waiting"}>
            <strong>{name}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ol>

      <div className="lab-dashboard" role="status">
        {rack && display ? (
          <><b data-rack={rack.color}>{display.temperature} °C · {rack.label}</b><span>Cooling {rack.cooling ? "on" : "off"}</span></>
        ) : <span>Send a reading to see the dashboard update.</span>}
      </div>
      {history.length > 0 && (
        <div className="lab-history">
          <h3>Stored samples</h3>
          <ol reversed start={history[0].id}>
            {history.map((sample) => <li key={sample.id}>{sample.temperature} °C</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
