"use client";

import { useEffect, useRef } from "react";

const droplets = [[22, -4], [14, -17], [-2, -23], [-16, -14], [-22, 4], [-10, 17], [6, 20], [17, 12]];

export default function CursorSplash() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = layer.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let start: { x: number; y: number } | undefined;
    const press = (event: PointerEvent) => {
      if (event.isPrimary && event.button === 0) start = { x: event.clientX, y: event.clientY };
    };
    const cancel = () => { start = undefined; };
    const splash = (event: MouseEvent) => {
      const origin = start;
      start = undefined;
      if (!origin || !event.detail || motion.matches || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) >= 6) return;
      if (surface.childElementCount >= 8) surface.firstElementChild?.remove();

      const burst = document.createElement("span");
      burst.className = "cursor-burst";
      burst.style.left = `${event.clientX}px`;
      burst.style.top = `${event.clientY}px`;
      for (const [x, y] of droplets) {
        const pixel = document.createElement("i");
        pixel.style.setProperty("--splash-x", `${x}px`);
        pixel.style.setProperty("--splash-y", `${y}px`);
        burst.append(pixel);
      }
      burst.addEventListener("animationend", (animation) => {
        if (animation.target === burst) burst.remove();
      });
      surface.append(burst);
    };

    document.addEventListener("pointerdown", press, true);
    document.addEventListener("pointercancel", cancel, true);
    document.addEventListener("click", splash, true);
    return () => {
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("pointercancel", cancel, true);
      document.removeEventListener("click", splash, true);
      surface.replaceChildren();
    };
  }, []);

  return <div className="cursor-effects" ref={layer} aria-hidden="true" />;
}
