// Indexed palette for the workshop. Each index has a night colour and a
// downlight-on colour; the room blends between them. Emissive indices glow
// the same in both.

export const C = {
  VOID: 0, LINE: 1, WALL_L: 2, WALL_L2: 3, WALL_R: 4, WALL_R2: 5, FLOOR: 6, FLOOR2: 7, FLOOR3: 8,
  WOOD_T: 9, WOOD_L: 10, WOOD_R: 11, METAL_T: 12, METAL_L: 13, METAL_R: 14, BLUE_T: 15, BLUE_L: 16, BLUE_R: 17,
  NAVY: 18, SCREEN: 19, SCREEN_TXT: 20, PINK: 21, PINK_D: 22, PINK_L: 23, WHITE: 24, GRAY: 25, DGRAY: 26,
  CORK: 27, CORK_D: 28, LED: 29, RED: 30, GOLD: 31, NEON_P: 32, NEON_B: 33, BULB: 34, BARK: 35, RUG_A: 36,
  RUG_B: 37, BLACK: 38, PAPER: 39, BLUEPRINT: 40, BP_LINE: 41, STEAM: 42, GREEN: 43,
  AMBER: 44, BEIGE_T: 45, BEIGE_L: 46, BEIGE_R: 47, LAV: 48, GLASS: 49, GLARE: 50,
  AMBER_D: 51, LEAF: 52, LEAF_D: 53, CHAR_T: 54, CHAR_L: 55, CHAR_R: 56,
  RUG_MARK: 57, TERRACOTTA: 58, SKIN: 59, SKIN_HI: 60, SKIN_SHADOW: 61, KITE_BLUE: 62, KITE_RAIL: 63, KITE_HI: 64,
} as const;

const NIGHT: string[] = [
  "#000000", "#050404", "#1f1d1e", "#121111", "#2b2928", "#211f1f", "#4e2f1c", "#3a2214", "#5d3a24",
  "#86552f", "#56341d", "#6b4226", "#4a4a4f", "#28282c", "#36363b", "#3f6bff", "#1d3aa8", "#2a4fd0",
  "#121111", "#0b1a5c", "#a9c6ff", "#ff8fb8", "#c2507e", "#ffd0e1", "#e8eefc", "#8a93ad", "#3a4054",
  "#7a5a3c", "#5c4128", "#4ee29a", "#b5413d", "#e0b24c", "#ff6fa5", "#6a95ff", "#3a3533", "#4a3442", "#353436",
  "#2c2b2d", "#05070d", "#c3cadc", "#1f3f9e", "#cfe0ff", "#9aa3bd", "#2f7a55",
  "#ffb347", "#d9d4dc", "#a9a3ad", "#7d7882", "#c8cdf0", "#1a1c26", "#3a3e52",
  "#7a4a1a", "#4f8a3c", "#2f5a26", "#2a292b", "#161516", "#1f1e20",
  "#514e50", "#d97757", "#b67c57", "#cf9a70", "#86553e", "#218eb5", "#15536f", "#63c7db",
];

const DAY: string[] = [
  "#000000", "#141010", "#4c4748", "#3b3637", "#5e5958", "#4e4948", "#a46a3e", "#83502b", "#b57a4a",
  "#c08650", "#8c5a33", "#a56f40", "#8e8e94", "#5c5c62", "#76767c", "#5b85ff", "#2c4fc4", "#3e66e6",
  "#2a2627", "#0b1a5c", "#a9c6ff", "#ff8fb8", "#d4588a", "#ffd6e4", "#ffffff", "#9aa3b8", "#5a6278",
  "#b88a5c", "#94693f", "#4ee29a", "#c94e48", "#f0c050", "#ff6fa5", "#6a95ff", "#fff3c8", "#6e4a5e", "#6e6a6c",
  "#5f5b5d", "#0b0e16", "#f2f4f8", "#2a52c8", "#e8f0ff", "#ffffff", "#3fa56f",
  "#ffc870", "#f4f2f7", "#c9c4cc", "#9e98a3", "#dde2ff", "#2a2d3a", "#5a6078",
  "#b06a20", "#6aa852", "#3f7432", "#4a4749", "#2c2a2b", "#3a3739",
  "#767274", "#e58d6e", "#ce946d", "#e0ae85", "#9b684c", "#33add0", "#1c6f8d", "#88dff0",
];

// Converts a hex colour to a 0 to 255 RGB triple
function rgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
//-----------//

export const NIGHT_RGB = NIGHT.map(rgb);
export const DAY_RGB = DAY.map(rgb);

// Indices that emit light and are never darkened
export const EMISSIVE = new Set<number>([C.SCREEN_TXT, C.LED, C.NEON_P, C.NEON_B, C.AMBER, C.AMBER_D]);
