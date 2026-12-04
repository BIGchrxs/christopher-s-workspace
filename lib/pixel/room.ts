// Christopher's Workshop as isometric pixel art.
// buildRoom draws everything that never moves once; drawFrame adds the
// animated pixels (screen, LEDs, petals, neon) on a copy each frame.

import { Raster, iso, isoBox, wallX, wallY, floorQuad, wallYText, wallXText, glyphPixels } from "./raster";
import { C } from "./palette";

export const W = 400;
export const H = 284;

export const OBJ = {
  COMPUTER: 1,
  LAMP: 2,
  BONSAI: 3,
  PEGBOARD: 4,
  CORK: 5,
  NEON: 6,
  POSTER: 7,
  CABINET: 8,
  BLUEPRINT: 9,
  RACK: 10,
  TOOLBOX: 12,
  KITEBOARD: 15,
  COFFEE: 16,
  LAPTOP: 17,
  PIP: 18,
  CLAUDE: 19,
  LAB_BENCH: 20,
} as const;

// Seeded random so the art is identical every load
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
//-----------//

/* ------------------------------------------------------------------ */
/* Static scene                                                          */
/* ------------------------------------------------------------------ */

// Dark walls: vertical acoustic slats on the left, concrete panels on the right, amber cove LEDs on top
function walls(r: Raster) {
  const rand = rng(21);
  wallX(r, 0, 0, 150, 0, 95, C.WALL_L);
  wallY(r, 0, 0, 150, 0, 95, C.WALL_R);
  // Slats: a dark gap every 3 units with a faint lit edge
  for (let t = 2; t < 150; t += 3) {
    const [a0, a1] = iso(0, t, 4);
    const [b0, b1] = iso(0, t, 92);
    r.line(a0, a1, b0, b1, C.WALL_L2);
  }
  // Concrete panels with seams and speckle
  for (let x = 30; x < 150; x += 30) {
    const [a0, a1] = iso(x, 0, 4);
    const [b0, b1] = iso(x, 0, 92);
    r.line(a0, a1, b0, b1, C.WALL_R2);
  }
  for (const z of [33, 63]) {
    const [a0, a1] = iso(0, 0, z);
    const [b0, b1] = iso(150, 0, z);
    r.line(a0, a1, b0, b1, C.WALL_R2);
  }
  for (let i = 0; i < 700; i++) {
    const [x, y] = iso(rand() * 150, 0, 4 + rand() * 88);
    r.px(x, y, rand() > 0.5 ? C.WALL_R2 : C.CHAR_T);
  }
  // Skirting
  wallX(r, 0, 0, 150, 0, 4, C.NAVY);
  wallY(r, 0, 0, 150, 0, 4, C.NAVY);
  // Thick wall caps
  floorQuad(r, -6, -6, 0, 150, 95, C.CHAR_T);
  floorQuad(r, -6, -6, 150, 0, 95, C.CHAR_T);
  wallX(r, -6, -6, 150, 87, 95, C.CHAR_L);
  wallY(r, -6, -6, 150, 87, 95, C.CHAR_R);
  const [p0, p1] = iso(0, 0, 95);
  const [q0, q1] = iso(0, 150, 95);
  const [s0, s1] = iso(150, 0, 95);
  r.line(p0, p1, q0, q1, C.LINE);
  r.line(p0, p1, s0, s1, C.LINE);
  const [k0, k1] = iso(0, 0, 0);
  const [k2, k3] = iso(0, 0, 95);
  r.line(k0, k1, k2, k3, C.LINE);
  // Wall ends where the room is cut open
  wallY(r, 150, -6, 0, 0, 95, C.CHAR_L);
  wallX(r, 150, -6, 0, 0, 95, C.CHAR_R);
  // Amber cove LEDs tucked under the cap
  const [c0, c1] = iso(1, 0, 93);
  const [c2, c3] = iso(149, 0, 93);
  r.line(c0, c1, c2, c3, C.AMBER);
  const [d0, d1] = iso(0, 1, 93);
  const [d2, d3] = iso(0, 149, 93);
  r.line(d0, d1, d2, d3, C.AMBER);
}
//-----------//

// The plinth the room sits on, with an amber underglow
function base(r: Raster) {
  isoBox(r, -6, -6, -10, 160, 160, 10, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE });
  const A = iso(-6, 154, -10);
  const B = iso(154, 154, -10);
  const D = iso(154, -6, -10);
  r.line(A[0], A[1], B[0], B[1], C.AMBER);
  r.line(B[0], B[1], D[0], D[1], C.AMBER);
  // Dithered glow spilling onto the "table" under the plinth
  const edge = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.abs(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const x = x0 + Math.sign(x1 - x0) * i;
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let k = 1; k <= 12; k++) {
        const dense = k <= 3 ? 1 : k <= 6 ? 2 : k <= 9 ? 3 : 4;
        if ((x + k) % dense === 0 && (k <= 3 || (x * 7 + k * 3) % 5 !== 0)) r.px(x, y + k, C.AMBER_D);
      }
    }
  };
  edge(A[0], A[1], B[0], B[1]);
  edge(B[0], B[1], D[0], D[1]);
}
//-----------//

export const FAIRY: [number, number][] = [];

// Wooden floorboards with staggered seams and a patterned rug
function floor(r: Raster) {
  const rand = rng(7);
  floorQuad(r, 0, 0, 150, 150, 0, C.FLOOR);
  for (let t = 6, row = 0; t < 150; t += 6, row++) {
    const [c0, c1] = iso(0, t, 0);
    const [d0, d1] = iso(150, t, 0);
    r.line(c0, c1, d0, d1, C.FLOOR2);
    for (let x = (row % 3) * 17 + 8; x < 150; x += 52) {
      const [e0, e1] = iso(x, t - 6, 0);
      const [f0, f1] = iso(x, t, 0);
      r.line(e0, e1, f0, f1, C.FLOOR2);
    }
  }
  for (let i = 0; i < 520; i++) {
    const [x, y] = iso(rand() * 150, rand() * 150, 0);
    r.px(x, y, rand() > 0.5 ? C.FLOOR3 : C.FLOOR2);
  }
  // Rug
  floorQuad(r, 46, 46, 112, 112, 0, C.RUG_B);
  const corners: [number, number][] = [
    [46, 46],
    [112, 46],
    [112, 112],
    [46, 112],
  ];
  corners.forEach(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % 4];
    const [a0, a1] = iso(x, y, 0);
    const [b0, b1] = iso(nx, ny, 0);
    r.line(a0, a1, b0, b1, C.CHAR_L);
  });
  const rr = rng(9);
  for (let i = 0; i < 260; i++) {
    const [x, y] = iso(47 + rr() * 64, 47 + rr() * 64, 0);
    r.px(x, y, rr() > 0.5 ? C.RUG_A : C.CHAR_T);
  }
}
//-----------//

// Server rack in the back corner, front face toward +x
function rack(r: Raster) {
  isoBox(r, 0, 4, 0, 16, 18, 58, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE }, OBJ.RACK);
  for (let z = 8; z <= 52; z += 8) {
    const [a0, a1] = iso(16, 6, z);
    const [b0, b1] = iso(16, 20, z);
    r.line(a0, a1, b0, b1, C.BLACK);
    const [c0, c1] = iso(16, 6, z + 1);
    const [d0, d1] = iso(16, 20, z + 1);
    r.line(c0, c1, d0, d1, C.METAL_L);
  }
}
//-----------//

// Pegboard with hand-drawn tools on the right wall
function pegboard(r: Raster) {
  const id = OBJ.PEGBOARD;
  wallY(r, 0, 10, 64, 34, 84, C.WOOD_L, id);
  wallY(r, 0, 12, 62, 36, 82, C.CHAR_T, id);
  for (let x = 14; x < 62; x += 4)
    for (let z = 38; z < 82; z += 4) {
      const [px, py] = iso(x, 0, z);
      r.px(px, py, C.CHAR_L, id);
    }
  const P = (x: number, z: number) => iso(x, 0, z);
  const seg = (x0: number, z0: number, x1: number, z1: number, c: number) => {
    const [a, b] = P(x0, z0);
    const [e, f] = P(x1, z1);
    r.line(a, b, e, f, c, id);
  };
  // Wrench
  seg(17, 76, 17, 56, C.METAL_T);
  seg(18, 76, 18, 56, C.GRAY);
  seg(15, 78, 20, 78, C.METAL_T);
  seg(15, 77, 15, 76, C.METAL_T);
  seg(20, 77, 20, 76, C.METAL_T);
  // Hammer
  seg(26, 74, 26, 54, C.WOOD_T);
  seg(27, 74, 27, 54, C.CHAR_L);
  for (let z = 74; z <= 77; z++) seg(22, z, 31, z, z === 77 ? C.WHITE : C.METAL_T);
  // Screwdrivers
  for (const [x, c] of [
    [35, C.METAL_T],
    [39, C.PAPER],
  ] as [number, number][]) {
    for (let z = 70; z <= 76; z++) seg(x, z, x + 1, z, c);
    seg(x, 69, x, 58, C.METAL_T);
  }
  // Hand saw
  for (let z = 56; z <= 72; z++) seg(44, z, 44 + Math.floor((z - 56) / 3) + 4, z, C.METAL_T);
  for (let z = 72; z <= 77; z++) seg(43, z, 50, z, C.WOOD_T);
  seg(44, 56, 48, 72, C.GRAY);
  // Pliers
  seg(54, 76, 55, 62, C.CHAR_T);
  seg(58, 76, 57, 62, C.CHAR_T);
  seg(55, 62, 56, 56, C.METAL_T);
  seg(57, 62, 56, 56, C.METAL_T);
  // Tape measure and spanner on the lower row
  for (let z = 40; z <= 46; z++) seg(16, z, 22, z, z === 46 ? C.PAPER : C.PAPER);
  seg(16, 43, 22, 43, C.CHAR_L);
  seg(28, 42, 46, 42, C.METAL_T);
  seg(28, 43, 46, 43, C.GRAY);
  seg(27, 41, 27, 44, C.METAL_T);
  seg(47, 41, 47, 44, C.METAL_T);
  // Spirit level
  for (let z = 50; z <= 52; z++) seg(30, z, 58, z, C.METAL_T);
  seg(42, 51, 45, 51, C.WHITE);
}
//-----------//

// Workbench with shelf, bins, vise and the rolled IDA blueprint
function bench(r: Raster) {
  isoBox(r, 12, 2, 6, 50, 16, 2, { top: C.WOOD_L, left: C.WOOD_L, right: C.WOOD_L, line: C.LINE });
  isoBox(r, 16, 5, 8, 12, 10, 7, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE });
  isoBox(r, 32, 5, 8, 12, 10, 7, { top: C.WOOD_T, left: C.WOOD_L, right: C.WOOD_R, line: C.LINE });
  isoBox(r, 11, 17, 0, 3, 3, 24, { top: C.METAL_T, left: C.METAL_L, right: C.METAL_R });
  isoBox(r, 60, 17, 0, 3, 3, 24, { top: C.METAL_T, left: C.METAL_L, right: C.METAL_R });
  isoBox(r, 10, 0, 24, 54, 20, 4, { top: C.WOOD_T, left: C.WOOD_L, right: C.WOOD_R, line: C.LINE, hi: C.GOLD });
  // Blueprint sheet and roll
  floorQuad(r, 16, 4, 36, 17, 28, C.BLUEPRINT, OBJ.BLUEPRINT);
  for (let t = 0; t < 3; t++) {
    const [a0, a1] = iso(19, 6 + t * 4, 28);
    const [b0, b1] = iso(33, 6 + t * 4, 28);
    r.line(a0, a1, b0, b1, C.BP_LINE, OBJ.BLUEPRINT);
  }
  const [c0, c1] = iso(26, 5, 28);
  const [d0, d1] = iso(26, 16, 28);
  r.line(c0, c1, d0, d1, C.BP_LINE, OBJ.BLUEPRINT);
  isoBox(r, 38, 4, 28, 4, 13, 3, { top: C.BP_LINE, left: C.BLUEPRINT, right: C.BLUEPRINT, line: C.LINE }, OBJ.BLUEPRINT);
  // Smart-X sensor rig beside the blueprint.
  const id = OBJ.LAB_BENCH;
  isoBox(r, 53, 5, 28, 8, 10, 4, { top: C.METAL_T, left: C.METAL_L, right: C.CHAR_T, line: C.LINE }, id);
  isoBox(r, 53, 5, 32, 3, 10, 6, { top: C.METAL_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE }, id);
  wallX(r, 56, 6, 14, 34, 37, C.SCREEN, id);
  r.line(...iso(56, 7, 35), ...iso(56, 12, 35), C.LED, id);
  r.px(...iso(60, 9, 32), C.AMBER, id);
}
//-----------//

// Two minimal framed prints and a small lit sign: the career wall
function corkboard(r: Raster) {
  const id = OBJ.CORK;
  const frame = (x0: number, x1: number, z0: number, z1: number) => {
    wallY(r, 0, x0, x1, z0, z1, C.BLACK, id);
    wallY(r, 0, x0 + 1, x1 - 1, z0 + 1, z1 - 1, C.CHAR_L, id);
    wallY(r, 0, x0 + 3, x1 - 3, z0 + 3, z1 - 3, C.PAPER, id);
  };
  const P = (x: number, z: number) => iso(x, 0, z);
  // Print one: mountain line drawing
  frame(80, 101, 44, 78);
  const ridge: [number, number][] = [
    [84, 50],
    [88, 60],
    [91, 56],
    [95, 66],
    [98, 52],
  ];
  for (let i = 0; i + 1 < ridge.length; i++) {
    const [a0, a1] = P(ridge[i][0], ridge[i][1]);
    const [b0, b1] = P(ridge[i + 1][0], ridge[i + 1][1]);
    r.line(a0, a1, b0, b1, C.CHAR_T, id);
  }
  const [mx, my] = P(93, 71);
  r.disc(mx, my, 1, C.CHAR_T, id);
  // Print two: a single circle over a horizon
  frame(105, 122, 50, 74);
  const [cx, cy] = P(113, 64);
  r.disc(cx, cy, 3, C.CHAR_T, id);
  const [h0, h1] = P(108, 57);
  const [h2, h3] = P(119, 57);
  r.line(h0, h1, h2, h3, C.CHAR_T, id);

  // Small lit sign: the contact hook
  wallY(r, 0, 80, 124, 83, 92, C.WALL_R, OBJ.NEON);
  wallYText(r, "LET'S BUILD", 80, 90, C.SCREEN_TXT, OBJ.NEON);
}
//-----------//

// Rolling toolbox under the corkboard
function toolbox(r: Raster) {
  isoBox(r, 82, 2, 2, 22, 14, 22, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE, hi: C.METAL_L }, OBJ.TOOLBOX);
  for (let z = 7; z <= 19; z += 6) {
    const [a0, a1] = iso(84, 16, z);
    const [b0, b1] = iso(102, 16, z);
    r.line(a0, a1, b0, b1, C.LINE, OBJ.TOOLBOX);
    const [c0, c1] = iso(90, 16, z + 3);
    const [d0, d1] = iso(96, 16, z + 3);
    r.line(c0, c1, d0, d1, C.METAL_T, OBJ.TOOLBOX);
  }
  for (const x of [84, 101]) {
    const [w0, w1] = iso(x, 16, 1);
    r.disc(w0, w1, 1, C.BLACK);
  }
}
//-----------//

export function drawToolboxDrawer(r: Raster, amount: number) {
  const extension = Math.round(amount * 8);
  if (!extension) return;
  const id = OBJ.TOOLBOX;
  const front = 16 + extension;
  isoBox(r, 84, 16, 13, 18, extension, 6, { top: C.CHAR_R, left: C.METAL_L, right: C.METAL_R, line: C.LINE }, id);
  if (extension >= 3) {
    r.line(...iso(87, 17, 19), ...iso(99, front - 2, 19), C.CORK, id);
  }
  r.line(...iso(90, front, 16), ...iso(96, front, 16), C.PAPER, id);
}

export const toolboxItems = ["Wrench", "Tape measure", "Flashlight", "Safety glasses", "Socket driver"] as const;

export function drawToolboxItem(r: Raster, x: number, y: number, item: typeof toolboxItems[number]) {
  if (item === "Tape measure") {
    r.rect(x - 3, y - 4, 6, 5, C.AMBER);
    r.line(x + 2, y, x + 7, y + 2, C.PAPER);
  } else if (item === "Flashlight") {
    r.rect(x - 3, y - 2, 7, 4, C.METAL_T);
    r.rect(x + 3, y - 3, 3, 6, C.BULB);
  } else if (item === "Safety glasses") {
    r.rect(x - 5, y - 2, 4, 4, C.GLARE);
    r.rect(x + 1, y - 2, 4, 4, C.GLARE);
    r.line(x - 1, y, x + 1, y, C.METAL_T);
  } else {
    r.line(x - 4, y + 3, x + 4, y - 4, C.GRAY);
    r.line(x - 3, y + 3, x + 4, y - 3, C.PAPER);
    if (item === "Wrench") r.line(x + 2, y - 5, x + 6, y - 2, C.METAL_T);
    else r.rect(x - 5, y + 1, 4, 4, C.CORK);
  }
}
//-----------//

// Blue filing cabinet: the projects archive
function cabinet(r: Raster) {
  isoBox(r, 128, 0, 0, 20, 16, 46, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE, hi: C.METAL_T }, OBJ.CABINET);
  for (let z = 11; z < 46; z += 11) {
    const [a0, a1] = iso(129, 16, z);
    const [b0, b1] = iso(147, 16, z);
    r.line(a0, a1, b0, b1, C.LINE, OBJ.CABINET);
  }
  for (let k = 0; k < 4; k++) {
    const z = 6 + k * 11;
    const [a0, a1] = iso(134, 16, z);
    const [b0, b1] = iso(142, 16, z);
    r.line(a0, a1, b0, b1, C.METAL_T, OBJ.CABINET);
    const [c0, c1] = iso(135, 16, z + 3);
    const [d0, d1] = iso(141, 16, z + 3);
    r.line(c0, c1, d0, d1, C.PAPER, OBJ.CABINET);
  }
}
//-----------//

// Nimbrial poster and modern workstation
function desk(r: Raster) {
  const id = OBJ.COMPUTER;
  // Nimbrial poster
  wallX(r, 0, 87, 125, 35, 81, C.METAL_L, OBJ.POSTER);
  wallX(r, 0, 88, 124, 36, 80, C.BLACK, OBJ.POSTER);
  const rand = rng(11);
  for (let yy = 90; yy < 122; yy += 4)
    for (let zz = 56; zz < 76; zz += 3)
      if (rand() < 0.45) wallX(r, 0, yy, yy + 3, zz, zz + 2, (yy + zz) % 7 ? C.CHAR_T : C.METAL_L, OBJ.POSTER);
  wallXText(r, "NIMBRIAL", 121, 54, C.WHITE, OBJ.POSTER);
  wallXText(r, "FOUNDER", 119, 46, C.METAL_T, OBJ.POSTER);

  const metal = { top: C.METAL_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE };
  for (const y of [32, 97]) {
    isoBox(r, 4, y, 0, 3, 3, 24, metal);
    isoBox(r, 32, y, 0, 3, 3, 24, metal);
    isoBox(r, 4, y, 0, 31, 3, 2, metal);
  }
  isoBox(r, 1, 30, 24, 37, 74, 2, { top: C.WOOD_T, left: C.WOOD_L, right: C.WOOD_R, hi: C.GOLD, line: C.LINE });

  // Wide flat panel, slim bezel and central stand.
  isoBox(r, 14, 53, 26, 13, 15, 1, metal, id);
  isoBox(r, 19, 59, 27, 3, 4, 12, metal, id);
  isoBox(r, 23, 41, 35, 3, 41, 24, metal, id);
  wallX(r, 26, 42, 81, 37, 58, C.SCREEN, id);
  r.line(...iso(26, 42, 58), ...iso(26, 81, 58), C.GLARE, id);
  r.px(...iso(26, 79, 36), C.LED, id);

  // Attack Shark X68 HE-inspired 65% keyboard with an RGB key bed.
  isoBox(r, 30, 47, 26, 8, 27, 2, metal, id);
  const keyColors = [C.NEON_B, C.NEON_P, C.PINK, C.LED];
  for (let row = 0; row < 4; row++) {
    for (let key = 0; key < 12; key++) {
      if (row === 3 && key >= 3 && key <= 7) continue;
      r.px(...iso(31 + row * 2, 48 + key * 2, 28), keyColors[Math.floor(key / 3)], id);
    }
  }
  r.line(...iso(37, 54, 28), ...iso(37, 62, 28), C.GRAY, id);
  floorQuad(r, 27, 77, 38, 94, 26, C.BLACK, id);
  r.line(...iso(38, 77, 26), ...iso(38, 94, 26), C.CHAR_T, id);
  isoBox(r, 31, 82, 26, 5, 5, 2, { ...metal, top: C.DGRAY }, id);
}
//-----------//

// Small laptop toward the far end of the worktop, separate from the desktop PC.
export function drawLaptop(r: Raster, opening: number) {
  const id = OBJ.LAPTOP;
  const metal = { top: C.METAL_R, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE };
  const hinge = 8;
  const nearRail = 79;
  const farRail = 91;
  const edge = 21 - Math.round(13 * opening);
  const height = 28 + Math.round(11 * opening);
  isoBox(r, hinge, nearRail, 26, 13, 12, 1, metal, id);
  if (opening > 0.1) {
    for (const x of [13, 15, 17]) r.line(...iso(x, nearRail + 2, 27), ...iso(x, farRail - 2, 27), C.GLARE, id);
  }
  const corners = [
    iso(hinge, nearRail, 28), iso(edge, nearRail, height),
    iso(edge, farRail, height), iso(hinge, farRail, 28),
  ];
  r.poly(corners, opening > 0.2 ? C.SCREEN : C.CHAR_T, id);
  corners.forEach((point, index) => r.line(...point, ...corners[(index + 1) % corners.length], C.LINE, id));
  r.line(...iso(edge, nearRail + 1, height), ...iso(edge, farRail - 1, height), opening > 0.2 ? C.SCREEN_TXT : C.METAL_T, id);
  if (opening > 0.72) r.line(...iso(hinge, nearRail + 3, 34), ...iso(hinge, farRail - 3, 34), C.BLUE_L, id);
}
//-----------//

// Office chair turned toward the desk
function chair(r: Raster) {
  isoBox(r, 47, 55, 0, 3, 3, 12, { top: C.METAL_T, left: C.METAL_L, right: C.METAL_R });
  const [c0, c1] = iso(48, 56, 0);
  r.line(c0 - 7, c1, c0 + 7, c1, C.LINE);
  r.line(c0, c1 - 3, c0, c1 + 3, C.LINE);
  isoBox(r, 41, 49, 12, 14, 14, 3, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE });
  isoBox(r, 53, 49, 15, 3, 14, 17, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE });
}
//-----------//

// Canopy pixel positions shared with the petal emitter
export const CANOPY: [number, number, number][] = [];

// Small flowering bonsai on the filing cabinet.
function bonsai(r: Raster) {
  const id = OBJ.BONSAI;
  isoBox(r, 134, 5, 46, 8, 7, 3, { top: C.DGRAY, left: C.BLACK, right: C.METAL_L, line: C.LINE }, id);
  const [x, y] = iso(138, 8, 49);
  r.line(x, y, x + 2, y - 7, C.BARK, id);
  r.line(x + 2, y - 7, x - 4, y - 10, C.BARK, id);
  r.line(x + 2, y - 7, x + 5, y - 12, C.BARK, id);
  CANOPY.length = 0;
  for (const [dx, dy, radius] of [[-5, -10, 3], [5, -12, 3], [0, -15, 4]]) {
    r.disc(x + dx, y + dy, radius, C.PINK_D, id);
    r.disc(x + dx - 1, y + dy - 1, radius - 1, C.PINK, id);
    r.px(x + dx - 2, y + dy - 2, C.PINK_L, id);
    CANOPY.push([x + dx, y + dy, radius]);
  }
}

const DESK_BULB = iso(34, 102, 58);

// Floor-standing task lamp positioned beside the desk, with its head aimed inward.
function lamp(r: Raster) {
  const id = OBJ.LAMP;
  const metal = { top: C.CHAR_T, left: C.BLACK, right: C.CHAR_R, line: C.LINE };
  isoBox(r, 21, 113, 0, 12, 10, 2, metal, id);
  const [baseX, baseY] = iso(27, 118, 2);
  const [jointX, jointY] = iso(27, 118, 67);
  const [x, y] = DESK_BULB;
  r.line(baseX, baseY, jointX, jointY, C.BLACK, id);
  r.line(baseX + 1, baseY, jointX + 1, jointY, C.METAL_T, id);
  r.line(jointX, jointY, x - 6, y - 9, C.BLACK, id);
  r.line(jointX, jointY - 1, x - 6, y - 10, C.METAL_T, id);
  r.disc(jointX, jointY, 2, C.METAL_R, id);
  r.poly([[x - 8, y - 13], [x - 3, y - 14], [x + 5, y - 5], [x - 2, y - 1]], C.CHAR_T, id);
  r.line(x - 7, y - 13, x + 5, y - 5, C.METAL_T, id);
  r.line(x - 2, y - 1, x + 5, y - 5, C.LINE, id);
  r.disc(x + 2, y - 1, 2, C.BULB, id);
  r.px(x + 2, y - 1, C.WHITE, id);
}
//-----------//

// Blue 2026 Duotone TS Big Air SLS, standing on one tip against the left wall.
function kiteboard(r: Raster) {
  const id = OBJ.KITEBOARD;
  const [x, y] = iso(5, 138, 0);
  const deck: [number, number][] = [
    [x - 7, y - 43], [x + 2, y - 47], [x + 6, y - 46], [x + 8, y - 42],
    [x + 8, y - 25], [x + 11, y - 7], [x + 10, y - 3], [x + 2, y + 1],
    [x - 2, y], [x - 4, y - 4], [x - 5, y - 24], [x - 8, y - 39],
  ];
  r.line(x - 3, y + 1, x + 12, y + 1, C.FLOOR2);
  r.poly(deck, C.KITE_BLUE, id, (px, py) => {
    if (py < y - 36) return (px + py) % 5 ? C.CHAR_R : C.METAL_L;
    if (px > x + 4 || (px * 3 + py * 5) % 13 === 0) return C.KITE_RAIL;
    return C.KITE_BLUE;
  });
  deck.forEach(([ax, ay], i) => {
    const [bx, by] = deck[(i + 1) % deck.length];
    r.line(ax, ay, bx, by, C.LINE, id);
  });
  r.line(x + 7, y - 41, x + 7, y - 25, C.KITE_RAIL, id);
  r.line(x + 7, y - 25, x + 10, y - 7, C.KITE_RAIL, id);
  r.line(x - 7, y - 35, x - 5, y - 23, C.KITE_HI, id);
  r.line(x - 5, y - 23, x - 3, y - 6, C.KITE_HI, id);
  for (const [dx, dy] of [[-2, -33], [2, -28], [-1, -23], [3, -19], [0, -10]]) {
    r.line(x + dx - 2, y + dy + 2, x + dx + 2, y + dy - 2, C.KITE_RAIL, id);
    r.px(x + dx + 3, y + dy - 1, C.KITE_HI, id);
  }
  for (const [dx, dy] of [[-1, -36], [4, -13]]) {
    r.poly([[x + dx - 3, y + dy], [x + dx + 2, y + dy - 2], [x + dx + 4, y + dy + 2], [x + dx - 2, y + dy + 4]], C.BLACK, id);
    r.line(x + dx - 2, y + dy, x + dx + 2, y + dy - 1, C.METAL_T, id);
  }
  // Duotone chevrons on the dark head and turquoise tail.
  r.line(x - 2, y - 44, x + 2, y - 43, C.KITE_HI, id);
  r.line(x + 2, y - 43, x - 2, y - 40, C.KITE_HI, id);
  r.line(x + 5, y - 8, x + 2, y - 5, C.CHAR_L, id);
  r.line(x + 2, y - 5, x + 6, y - 4, C.CHAR_L, id);
}
//-----------//

export const CLAUDE_SHELF_POSITION = iso(6, 74, 70);

// Floating shelf with books and a speaker
function shelf(r: Raster) {
  isoBox(r, 0, 34, 68, 10, 46, 2, { top: C.WOOD_T, left: C.WOOD_L, right: C.WOOD_R, line: C.LINE });
  const [l0, l1] = iso(10, 35, 67);
  const [l2, l3] = iso(10, 79, 67);
  r.line(l0, l1, l2, l3, C.AMBER);
  const colours = [C.CHAR_T, C.PAPER, C.METAL_L, C.WOOD_L, C.BEIGE_L, C.CHAR_R, C.METAL_T];
  let y = 36;
  for (let i = 0; i < 9; i++) {
    const w = 2 + (i % 2);
    const h = 8 + ((i * 5) % 4);
    const c = colours[i % colours.length];
    isoBox(r, 2, y, 70, 6, w, h, { top: c, left: c, right: c, line: C.LINE });
    y += w;
  }
  isoBox(r, 2, 62, 70, 6, 6, 9, { top: C.CHAR_T, left: C.CHAR_L, right: C.CHAR_R, line: C.LINE });
  const [sp0, sp1] = iso(8, 65, 75);
  r.disc(sp0, sp1, 1, C.METAL_L);

  // Terracotta Claude figurine on the empty end of the shelf.
  const [clawX, clawY] = CLAUDE_SHELF_POSITION;
  const id = OBJ.CLAUDE;
  r.rect(clawX - 5, clawY - 8, 11, 6, C.TERRACOTTA, id);
  r.rect(clawX - 7, clawY - 6, 2, 3, C.TERRACOTTA, id);
  r.rect(clawX + 6, clawY - 6, 2, 3, C.TERRACOTTA, id);
  for (const leg of [-4, -1, 2, 5]) r.rect(clawX + leg, clawY - 2, 1, 2, C.TERRACOTTA, id);
  r.rect(clawX - 3, clawY - 7, 1, 2, C.LINE, id);
  r.rect(clawX + 3, clawY - 7, 1, 2, C.LINE, id);
}
//-----------//

// Draws the whole static workshop in painter's order
export function buildRoom(r: Raster, includeProps = true) {
  r.idx.fill(C.VOID);
  r.ids.fill(0);
  walls(r);
  base(r);
  floor(r);
  if (includeProps) kiteboard(r);
  shelf(r);
  pegboard(r);
  corkboard(r);
  rack(r);
  bench(r);
  toolbox(r);
  cabinet(r);
  bonsai(r);
  desk(r);
  if (includeProps) drawLaptop(r, 0);
  chair(r);
  lamp(r);
}
//-----------//

/* ------------------------------------------------------------------ */
/* Animated layer                                                        */
/* ------------------------------------------------------------------ */

type Petal = { x: number; y: number; vx: number; vy: number; life: number; c: number };
const petals: Petal[] = [];

// Queues a burst of petals from the bonsai canopy
export function burstPetals(n = 60) {
  for (let i = 0; i < n; i++) spawnPetal(true);
}
//-----------//

// Emits one petal from a random canopy cluster
function spawnPetal(burst = false) {
  if (!CANOPY.length) return;
  const [cx, cy, rad] = CANOPY[(Math.random() * CANOPY.length) | 0];
  petals.push({
    x: cx + (Math.random() - 0.5) * rad * 2,
    y: cy + (Math.random() - 0.5) * rad,
    vx: (burst ? (Math.random() - 0.3) * 40 : 4 + Math.random() * 6),
    vy: burst ? -10 - Math.random() * 20 : 6 + Math.random() * 6,
    life: burst ? 5 + Math.random() * 3 : 8 + Math.random() * 6,
    c: Math.random() > 0.5 ? C.PINK_L : C.PINK,
  });
}
//-----------//

// Text the display types on loop, drawn as pixel strokes on the screen face
const SCREEN_LINES = [14, 9, 17, 11, 6, 15, 12];

// Draws all moving pixels for time t (seconds) on top of the static scene
export function drawObjectCue(r: Raster, base: Raster, backdrop: Raster, id: number, progress: number) {
  const amount = Math.sin(Math.PI * Math.min(1, progress * 0.78));
  if (id === OBJ.CABINET) {
    const extension = Math.round(amount * 11);
    if (!extension) return;
    isoBox(r, 129, 16, 33, 18, extension, 10, { top: C.DGRAY, left: C.CHAR_T, right: C.CHAR_R, line: C.LINE }, id);
    floorQuad(r, 131, 17, 146, 16 + extension, 43, C.PAPER, id);
    const front = 16 + extension;
    r.line(...iso(135, front, 38), ...iso(141, front, 38), C.GRAY, id);
  } else if (id === OBJ.BLUEPRINT) {
    const end = 38 + Math.round(amount * 13);
    floorQuad(r, 16, 4, end, 17, 28, C.BLUEPRINT, id);
    r.line(...iso(19, 9, 28), ...iso(end - 2, 9, 28), C.BP_LINE, id);
    r.line(...iso(21, 14, 28), ...iso(end - 4, 14, 28), C.BP_LINE, id);
    isoBox(r, end - 2, 4, 28, 4, 13, 3, { top: C.BP_LINE, left: C.BLUEPRINT, right: C.BLUEPRINT, line: C.LINE }, id);
  } else if (id === OBJ.KITEBOARD) {
    const [footX, footY] = iso(5, 138, 0);
    for (let y = footY - 48; y <= footY + 1; y++) {
      for (let x = footX - 9; x <= footX + 12; x++) {
        const index = y * W + x;
        if (base.ids[index] !== id) continue;
        r.idx[index] = backdrop.idx[index];
        r.ids[index] = backdrop.ids[index];
      }
    }
    for (let y = footY - 48; y <= footY + 1; y++) {
      for (let x = footX - 9; x <= footX + 12; x++) {
        const index = y * W + x;
        if (base.ids[index] !== id) continue;
        r.px(x + Math.round((footY - y) * amount * 0.19), y, base.idx[index], id);
      }
    }
  }
}

export function drawFrame(r: Raster, t: number, dt: number, hover: number, bootAge: number, reducedMotion: boolean) {
  // Flat-panel display: typed lines and a blinking cursor
  const id = OBJ.COMPUTER;
  const cycle = t % 9;
  const typed = reducedMotion ? Infinity : Math.floor(cycle * 12);
  let used = 0;
  SCREEN_LINES.forEach((len, row) => {
    const z = 53 - row * 2;
    if (z < 43) return;
    const show = Math.max(0, Math.min(len, typed - used));
    used += len;
    if (show > 0) {
      const [a0, a1] = iso(26, 63, z);
      const [b0, b1] = iso(26, 63 - show, z);
      r.line(a0, a1, b0, b1, row === 0 ? C.WHITE : C.SCREEN_TXT, id);
    }
  });
  if (!reducedMotion && Math.floor(t * 2.5) % 2 === 0) {
    const [cx, cy] = iso(26, 63 - (typed % 15), 44);
    r.px(cx, cy, C.SCREEN_TXT, id);
    r.px(cx + 1, cy, C.SCREEN_TXT, id);
    r.px(cx, cy - 1, C.SCREEN_TXT, id);
    r.px(cx + 1, cy - 1, C.SCREEN_TXT, id);
  }

  if (reducedMotion) return;

  if (hover === id || bootAge < 0.65) {
    const z = bootAge < 0.65 ? 48 + Math.min(6, Math.floor(bootAge * 18)) : 44 + Math.floor(t * 12) % 11;
    r.line(...iso(26, 47, z), ...iso(26, 65, z), bootAge < 0.65 ? C.SCREEN_TXT : C.GLARE, id);
  }

  // Server rack and tower LEDs
  for (let z = 8, k = 0; z <= 52; z += 8, k++) {
    for (let j = 0; j < 3; j++) {
      const on = Math.sin(t * (2 + ((k + j) % 4)) + k * 1.7 + j) > -0.1;
      if (!on) continue;
      const [lx, ly] = iso(16, 8 + j * 3, z + 4);
      r.px(lx, ly, j === 2 ? C.AMBER : C.SCREEN_TXT, OBJ.RACK);
    }
  }
  const [tx, ty] = iso(26, 79, 36);
  if (Math.sin(t * 6) > 0) r.px(tx, ty, C.AMBER, OBJ.COMPUTER);

  // Fairy lights twinkle
  FAIRY.forEach(([fx, fy], i) => {
    const on = Math.sin(t * 1.7 + i * 2.1) > -0.6;
    r.px(fx, fy, on ? C.AMBER : C.GOLD);
    if (on) r.px(fx, fy + 1, C.AMBER);
  });

  // Neon flicker
  const flick = Math.sin(t * 31) > 0.96 || t % 6 > 5.86;
  if (flick) wallYText(r, "LET'S BUILD", 80, 90, C.GLARE, OBJ.NEON);

  // Petals
  if (Math.random() < dt * 3) spawnPetal();
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.life -= dt;
    p.vy += dt * (p.vy < 8 ? 18 : 0);
    p.vx += Math.sin(t * 2 + i) * dt * 6;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0 || p.y > H || p.x > W) {
      petals.splice(i, 1);
      continue;
    }
    r.px(p.x, p.y, p.c);
    if ((i + Math.floor(t * 4)) % 3 === 0) r.px(p.x + 1, p.y, p.c);
  }
}
//-----------//

/* ------------------------------------------------------------------ */
/* Lighting                                                               */
/* ------------------------------------------------------------------ */

type Light = { x: number; y: number; r: number; c: [number, number, number]; k: number };

// Night light sources: CRT, neon, bonsai, rack and LED strip
export function nightLights(): Light[] {
  const [sx, sy] = iso(27, 62, 48);
  const [nx, ny] = iso(100, 0, 80);
  const [bx, by] = iso(138, 8, 60);
  const [rx, ry] = iso(20, 13, 30);
  const cove: Light[] = [];
  for (let t = 8; t < 150; t += 18) {
    const [ax, ay] = iso(t, 0, 84);
    const [cx, cy] = iso(0, t, 84);
    cove.push({ x: ax, y: ay, r: 40, c: [255, 160, 70], k: 0.42 }, { x: cx, y: cy, r: 40, c: [255, 160, 70], k: 0.42 });
  }
  const [hx, hy] = iso(8, 56, 62);
  return [
    { x: sx, y: sy, r: 58, c: [92, 161, 255], k: 0.76 },
    { x: nx, y: ny, r: 44, c: [150, 190, 255], k: 0.25 },
    { x: bx, y: by, r: 36, c: [255, 120, 170], k: 0.25 },
    { x: rx, y: ry, r: 28, c: [80, 230, 160], k: 0.18 },
    { x: hx, y: hy, r: 40, c: [255, 170, 80], k: 0.55 },
    ...cove,
  ];
}
//-----------//

// Day light sources: the exposed bulb and the pool on the desk
export function dayLights(): Light[] {
  const [cx, cy] = iso(33, 79, 26);
  const [lx, ly] = DESK_BULB;
  const [fx, fy] = iso(54, 91, 0);
  return [
    { x: cx, y: cy, r: 74, c: [255, 201, 140], k: 0.88 },
    { x: lx, y: ly + 8, r: 42, c: [255, 224, 173], k: 0.58 },
    { x: fx, y: fy, r: 49, c: [255, 208, 153], k: 0.25 },
  ];
}
//-----------//

// The laptop stays on a separate light channel from the room and floor lamp.
export function laptopLights(): Light[] {
  const [x, y] = iso(18, 85, 24);
  return [
    { x, y, r: 29, c: [74, 170, 255], k: 0.9 },
    { x: x + 7, y: y + 9, r: 25, c: [61, 138, 248], k: 0.42 },
  ];
}

// Bakes light sources into a per-pixel RGB add map
export function bakeLights(lights: Light[]) {
  const map = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      for (const l of lights) {
        const dx = x - l.x;
        const dy = (y - l.y) * 1.4;
        const d = Math.sqrt(dx * dx + dy * dy) / l.r;
        if (d >= 1) continue;
        const f = (1 - d) * (1 - d) * l.k;
        map[i] += l.c[0] * f;
        map[i + 1] += l.c[1] * f;
        map[i + 2] += l.c[2] * f;
      }
    }
  return map;
}
//-----------//
