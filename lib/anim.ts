"use client";

import { animate, stagger, splitText } from "animejs";
import { prefersReducedMotion } from "./scroll";

const GLYPHS = "01<>{}[]/=+*#$&_;:ABCDEFabcdef";

// Runs a callback once when an element scrolls into view
export function onceVisible(el: Element, cb: () => void, threshold = 0.25) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          cb();
          io.disconnect();
        }
      });
    },
    { threshold }
  );
  io.observe(el);
  return () => io.disconnect();
}
//-----------//

// Decodes text from random glyphs into its final value, like a compiler resolving symbols
export function scramble(el: HTMLElement, duration = 900) {
  const final = el.dataset.text || el.textContent || "";
  el.dataset.text = final;
  if (prefersReducedMotion()) {
    el.textContent = final;
    return;
  }
  const state = { p: 0 };
  animate(state, {
    p: 1,
    duration,
    ease: "outQuad",
    onUpdate: () => {
      const reveal = Math.floor(state.p * final.length);
      let out = "";
      for (let i = 0; i < final.length; i++) {
        const c = final[i];
        if (i < reveal || c === " ") out += c;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = final;
    },
  });
}
//-----------//

// Splits a heading into characters and lifts them in with a stagger
export function riseChars(el: HTMLElement, delay = 0) {
  if (prefersReducedMotion()) return;
  const split = splitText(el, { chars: { wrap: "clip" } });
  animate(split.chars, {
    y: ["110%", "0%"],
    rotate: [8, 0],
    duration: 1100,
    delay: stagger(28, { start: delay }),
    ease: "outExpo",
  });
}
//-----------//

// Fades and slides a set of elements in with a stagger
export function riseIn(targets: Element[] | NodeListOf<Element>, delay = 0) {
  if (prefersReducedMotion()) return;
  animate(targets, {
    opacity: [0, 1],
    y: [40, 0],
    duration: 1000,
    delay: stagger(80, { start: delay }),
    ease: "outExpo",
  });
}
//-----------//
