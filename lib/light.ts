"use client";

import { animate } from "animejs";
import { env, getState, setState } from "./state";
import { prefersReducedMotion } from "./scroll";

let running: ReturnType<typeof animate> | null = null;

export function toggleLight() {
  const on = !getState().light;
  running?.cancel();
  setState({ light: on });
  document.documentElement.dataset.theme = on ? "light" : "dark";

  if (prefersReducedMotion()) {
    env.level = on ? 1 : 0;
    return;
  }
  running = animate(env, {
    level: on ? 1 : 0,
    duration: on ? 420 : 260,
    ease: on ? "outQuad" : "inOutQuad",
  });
}
