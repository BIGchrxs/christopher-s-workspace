// A tiny indexed-colour raster for drawing genuine pixel art in code.
// Every pixel holds a palette index plus an object id used for hit testing.
// Nothing is anti-aliased: edges are exact pixels, like hand-placed art.

export class Raster {
  w: number;
  h: number;
  idx: Uint8Array;
  ids: Uint16Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.idx = new Uint8Array(w * h);
    this.ids = new Uint16Array(w * h);
  }

  // Copies another raster's pixels into this one
  copyFrom(r: Raster) {
    this.idx.set(r.idx);
    this.ids.set(r.ids);
  }
  //-----------//

  // Sets one pixel; id 0 keeps the existing id
  px(x: number, y: number, c: number, id = 0) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.idx[i] = c;
    if (id) this.ids[i] = id;
  }
  //-----------//

  // Reads a pixel's palette index
  get(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.idx[(y | 0) * this.w + (x | 0)];
  }
  //-----------//

  // Fills a rectangle
  rect(x: number, y: number, w: number, h: number, c: number, id = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, id);
  }
  //-----------//

  // Fills a rectangle with a 2-colour checker dither
  dither(x: number, y: number, w: number, h: number, a: number, b: number, id = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, (x + i + y + j) & 1 ? a : b, id);
  }
  //-----------//

  // Bresenham line
  line(x0: number, y0: number, x1: number, y1: number, c: number, id = 0) {
    x0 |= 0;
    y0 |= 0;
    x1 |= 0;
    y1 |= 0;
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c, id);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }
  //-----------//

  // Scanline polygon fill on pixel centres; pattern lets a face be dithered
  poly(pts: [number, number][], c: number, id = 0, pattern?: (x: number, y: number) => number) {
    let minY = Infinity;
    let maxY = -Infinity;
    pts.forEach(([, y]) => {
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });
    minY = Math.max(0, Math.floor(minY));
    maxY = Math.min(this.h - 1, Math.ceil(maxY));
    const xs: number[] = [];
    for (let y = minY; y <= maxY; y++) {
      const cy = y + 0.5;
      xs.length = 0;
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) xs.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.ceil(xs[k] - 0.5);
        const x1 = Math.floor(xs[k + 1] - 0.5);
        for (let x = x0; x <= x1; x++) this.px(x, y, pattern ? pattern(x, y) : c, id);
      }
    }
  }
  //-----------//

  // Filled circle
  disc(cx: number, cy: number, r: number, c: number, id = 0) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.px(cx + x, cy + y, c, id);
  }
  //-----------//
}

/* ------------------------------------------------------------------ */
/* Isometric projection                                                  */
/* ------------------------------------------------------------------ */

// World units are pixels. x runs down-right, y runs down-left, z is up.
export const ISO = { ox: 200, oy: 104 };

// Projects a world point to screen pixels with a clean 2:1 slope
export function iso(x: number, y: number, z: number): [number, number] {
  return [ISO.ox + (x - y), ISO.oy + Math.floor((x + y) / 2) - z];
}
//-----------//

export type BoxStyle = { top: number; left: number; right: number; line?: number; hi?: number };

// Draws a shaded iso box: top, left (+y) and right (+x) faces with a dark outline
export function isoBox(r: Raster, x: number, y: number, z: number, w: number, d: number, h: number, s: BoxStyle, id = 0) {
  const A = iso(x, y, z + h);
  const B = iso(x + w, y, z + h);
  const C = iso(x + w, y + d, z + h);
  const D = iso(x, y + d, z + h);
  const E = iso(x + w, y, z);
  const F = iso(x + w, y + d, z);
  const G = iso(x, y + d, z);
  // Left face (facing +y), right face (facing +x), top
  r.poly([D, C, F, G], s.left, id);
  r.poly([B, C, F, E], s.right, id);
  r.poly([A, B, C, D], s.top, id);
  if (s.line !== undefined) {
    const L = s.line;
    r.line(A[0], A[1], B[0], B[1], L);
    r.line(B[0], B[1], E[0], E[1], L);
    r.line(E[0], E[1], F[0], F[1], L);
    r.line(F[0], F[1], G[0], G[1], L);
    r.line(G[0], G[1], D[0], D[1], L);
    r.line(D[0], D[1], A[0], A[1], L);
  }
  if (s.hi !== undefined) {
    r.line(D[0], D[1], C[0], C[1], s.hi);
    r.line(C[0], C[1], B[0], B[1], s.hi);
    r.line(C[0], C[1], F[0], F[1] - 1, s.hi);
  }
}
//-----------//

// Fills a quad lying on the x=0 wall plane (visible from +x)
export function wallX(r: Raster, x: number, y0: number, y1: number, z0: number, z1: number, c: number, id = 0, pattern?: (x: number, y: number) => number) {
  r.poly([iso(x, y0, z1), iso(x, y1, z1), iso(x, y1, z0), iso(x, y0, z0)], c, id, pattern);
}
//-----------//

// Fills a quad lying on the y=0 wall plane (visible from +y)
export function wallY(r: Raster, y: number, x0: number, x1: number, z0: number, z1: number, c: number, id = 0, pattern?: (x: number, y: number) => number) {
  r.poly([iso(x0, y, z1), iso(x1, y, z1), iso(x1, y, z0), iso(x0, y, z0)], c, id, pattern);
}
//-----------//

// Fills a quad on the floor (or any flat z level)
export function floorQuad(r: Raster, x0: number, y0: number, x1: number, y1: number, z: number, c: number, id = 0, pattern?: (x: number, y: number) => number) {
  r.poly([iso(x0, y0, z), iso(x1, y0, z), iso(x1, y1, z), iso(x0, y1, z)], c, id, pattern);
}
//-----------//

/* ------------------------------------------------------------------ */
/* 3x5 pixel font                                                       */
/* ------------------------------------------------------------------ */

const GLYPHS: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
  K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010",
  P: "111101111100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010",
  Z: "111001010100111", "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110",
  "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010", "8": "111101111101111",
  "9": "111101111001110", ":": "000010000010000", ".": "000000000000010", "-": "000000111000000", ">": "100010001010100",
  "/": "001001010100100", "_": "000000000000111", "'": "010010000000000", "+": "000010111010000", "!": "010010010000010",
  "#": "101111101111101", "&": "010101010101011", "?": "110001010000010", " ": "000000000000000",
};

// Draws text in the 3x5 font; returns the width drawn
export function text(r: Raster, s: string, x: number, y: number, c: number, id = 0) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === "1") r.px(cx + i, y + j, c, id);
    cx += 4;
  }
  return cx - x;
}
//-----------//

// Calls back with every lit pixel of a string in the 3x5 font
export function glyphPixels(s: string, cb: (gx: number, gy: number) => void) {
  let cx = 0;
  for (const ch of s.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === "1") cb(cx + i, j);
    cx += 4;
  }
}
//-----------//

// Draws one glyph upright at a screen position, at an integer pixel scale
function glyphAt(r: Raster, ch: string, x: number, y: number, c: number, id: number, sc: number) {
  glyphPixels(ch, (gx, gy) => r.rect(x + gx * sc, y + gy * sc, sc, sc, c, id));
}
//-----------//

// Writes text onto the y=0 wall: letters stay upright and step down the wall's slope, like a painted sign
export function wallYText(r: Raster, s: string, x0: number, z0: number, c: number, id = 0, sc = 1) {
  Array.from(s).forEach((ch, k) => {
    const [x, y] = iso(x0 + k * 4 * sc, 0, z0);
    glyphAt(r, ch, x, y, c, id, sc);
  });
}
//-----------//

// Writes text onto the x=0 wall, reading left to right along -y
export function wallXText(r: Raster, s: string, y0: number, z0: number, c: number, id = 0, sc = 1) {
  Array.from(s).forEach((ch, k) => {
    const [x, y] = iso(0, y0 - k * 4 * sc, z0);
    glyphAt(r, ch, x, y, c, id, sc);
  });
}
//-----------//

// Assigns an object id to every non-empty pixel in a rectangle without changing colours
Raster.prototype.setId = function (this: Raster, x: number, y: number, w: number, h: number, id: number) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const xx = x + i;
      const yy = y + j;
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      this.ids[yy * this.w + xx] = id;
    }
};
//-----------//

declare module "./raster" {
  interface Raster {
    setId(x: number, y: number, w: number, h: number, id: number): void;
  }
}
