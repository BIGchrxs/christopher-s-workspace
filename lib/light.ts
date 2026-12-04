"use client";

import { animate, steps } from "animejs";
import { env, getState, setState } from "./state";
import { prefersReducedMotion } from "./scroll";

let running: ReturnType<typeof animate> | null = null;

// Applies the theme so the page chrome follows the room
function applyTheme(light: boolean) {
  document.documentElement.dataset.theme = light ? "light" : "dark";
}
//-----------//

// Flicks the lamp on with a fluorescent stutter, or fades it off
export function toggleLight() {
  const on = !getState().light;
  setState({ light: on });
  running?.pause();
  if (prefersReducedMotion()) {
    env.level = on ? 1 : 0;
    applyTheme(on);
    return;
  }
  if (on) {
    running = animate(env, {
      level: [
        { to: 0.6, duration: 60 },
        { to: 0.05, duration: 90 },
        { to: 0.85, duration: 60 },
        { to: 0.2, duration: 120 },
        { to: 1, duration: 300 },
      ],
      ease: steps(1),
    });
    setTimeout(() => applyTheme(true), 340);
  } else {
    applyTheme(false);
    running = animate(env, { level: 0, duration: 600, ease: steps(6) });
  }
}
//-----------//
