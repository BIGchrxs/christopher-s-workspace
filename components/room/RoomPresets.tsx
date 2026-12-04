"use client";

import { useEffect, useRef, useState } from "react";
import { restoreRoomPreset, selectRoomPreset } from "@/lib/light";
import { useStore, type RoomPreset } from "@/lib/state";

const presets: { id: RoomPreset; name: string }[] = [
  { id: "daylight", name: "Daylight" },
  { id: "late-night", name: "Late-night build" },
  { id: "rain", name: "Cape Town rain" },
];

function createRainAudio() {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const channel = buffer.getChannelData(0);
  let sample = 0;
  for (let i = 0; i < channel.length; i++) {
    sample = sample * 0.7 + (Math.random() * 2 - 1) * 0.3;
    channel[i] = sample;
  }
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  noise.buffer = buffer;
  noise.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  volume.gain.value = 0.22;
  noise.connect(filter).connect(volume).connect(context.destination);
  noise.start();
  return context;
}

export default function RoomPresets({ active }: { active: boolean }) {
  const preset = useStore((state) => state.roomPreset);
  const [sound, setSound] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    restoreRoomPreset();
    return () => { if (audio.current) void audio.current.close().catch(() => {}); };
  }, []);

  const stop = () => {
    const previous = audio.current;
    audio.current = null;
    if (previous) void previous.close().catch(() => {});
    setSound(false);
  };

  useEffect(() => {
    if (!active || preset !== "rain") stop();
    if (!active && details.current) details.current.open = false;
  }, [active, preset]);

  const toggleSound = async () => {
    if (audio.current) {
      stop();
      return;
    }
    setAudioError(false);
    let current: AudioContext | undefined;
    try {
      current = createRainAudio();
      audio.current = current;
      await current.resume();
      if (audio.current === current) setSound(true);
    } catch {
      if (current && audio.current !== current) return;
      stop();
      setAudioError(true);
    }
  };

  return (
    <details className="room-presets" ref={details}>
      <summary className="px-btn">Room presets</summary>
      <div className="room-presets-menu">
        {presets.map(({ id, name }) => (
          <button key={id} type="button" className="btn" aria-pressed={preset === id} onClick={() => selectRoomPreset(id)}>
            {name}
          </button>
        ))}
        {preset === "rain" && (
          <button type="button" className="btn" aria-pressed={sound} onClick={toggleSound}>
            {sound ? "Mute rain" : "Play rain sound"}
          </button>
        )}
        {audioError && preset === "rain" && <span role="status">Rain audio is unavailable in this browser.</span>}
      </div>
    </details>
  );
}
