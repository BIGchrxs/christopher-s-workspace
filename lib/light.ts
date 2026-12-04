"use client";

import { animate } from "animejs";
import { env, getState, setState, type RoomPreset } from "./state";
import { prefersReducedMotion } from "./scroll";

let running: ReturnType<typeof animate> | null = null;

const PRESET_KEY = "workshop.room-preset";

function applyLight(on: boolean, immediate: boolean) {
  running?.cancel();
  setState({ light: on });
  document.documentElement.dataset.theme = on ? "light" : "dark";

  if (immediate || prefersReducedMotion()) {
    env.level = on ? 1 : 0;
    return;
  }
  running = animate(env, {
    level: on ? 1 : 0,
    duration: on ? 420 : 260,
    ease: on ? "outQuad" : "inOutQuad",
  });
}


export function toggleLight() {
  applyLight(!getState().light, false);
}

export function selectRoomPreset(preset: RoomPreset, restore = false) {
  setState({ roomPreset: preset });
  applyLight(preset === "daylight", restore);
  if (!restore) {
    try {
      localStorage.setItem(PRESET_KEY, preset);
    } catch {
      // The room still works when storage is disabled.
    }
  }
}

export function restoreRoomPreset() {
  try {
    const saved = localStorage.getItem(PRESET_KEY);
    if (saved === "daylight" || saved === "late-night" || saved === "rain") selectRoomPreset(saved, true);
  } catch {
    // Use the initial preset when storage is unavailable.
  }
}
