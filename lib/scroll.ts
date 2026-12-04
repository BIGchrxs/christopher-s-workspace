// Shared, mutable scroll state read inside Three.js render loops.
// Kept outside React state so the 3D scenes never re-render on scroll.

export const scrollState = {
  hero: 0, // 0 to 1 progress through the pinned hero
  velocity: 0, // smoothed scroll velocity from Lenis
  page: 0, // 0 to 1 progress through the whole page
};

export const pointer = { x: 0, y: 0 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
