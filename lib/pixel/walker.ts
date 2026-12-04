import { C } from "./palette";
import { OBJ } from "./room";
import { iso, type Raster } from "./raster";

type Point = readonly [number, number];
export type WalkOrder = { route: readonly Point[]; facing: number; carrying?: boolean };
type Gesture = typeof stops[number]["action"] | "reach" | "folder";
const aisle: Point = [78, 70];
const stops = [
  { at: [44, 76], facing: -1, action: "type" },
  { at: [57, 26], facing: 1, action: "inspect" },
  { at: [126, 21], facing: 1, action: "water" },
  { at: [44, 101], facing: -1, action: "coffee" },
] as const;
const coffeeStop = stops.length - 1;
const sipDuration = 3.6;
export const coffeePosition = iso(35, 98, 26);

export function drawMug(r: Raster, x: number, y: number, facing = 1, id = 0) {
  r.rect(x - 2, y - 5, 5, 5, C.BEIGE_L, id);
  r.line(x - 2, y - 5, x + 2, y - 5, C.BARK, id);
  r.line(x - 2, y - 4, x - 2, y - 1, C.BEIGE_T, id);
  r.px(x + facing * 3, y - 3, C.BEIGE_T, id);
}

// Each trip goes through the open aisle, keeping the sprite clear of furniture.
export function createWalker() {
  let [x, y] = aisle;
  let stop = 0;
  let target: readonly [number, number] = stops[stop].at;
  let returning = false;
  let activity = 0;
  let step = 0;
  let facing = -1;
  let previousOrder: WalkOrder | null = null;
  let leg = 0;
  let tripsUntilCoffee = 2 + Math.floor(Math.random() * 2);

  return (r: Raster, dt: number, reducedMotion: boolean, paused: boolean, chuckle: number, order: WalkOrder | null, coffeeAvailable: boolean) => {
    if (order !== previousOrder) {
      leg = 0;
      activity = 0;
      returning = true;
      target = aisle;
      previousOrder = order;
    }
    const holdingMug = coffeeAvailable && !reducedMotion && !order && stop === coffeeStop && activity > 0;
    if (coffeeAvailable && !holdingMug) drawMug(r, ...coffeePosition, 1, OBJ.COFFEE);
    if (reducedMotion) {
      return drawPerson(r, aisle[0], aisle[1], -1, 0);
    }
    if (order) {
      let travel = Math.max(0, dt) * 112;
      while (leg < order.route.length) {
        const [tx, ty] = order.route[leg];
        const dx = tx - x;
        const dy = ty - y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.01 && Math.abs(dx - dy) > 0.1) facing = dx > dy ? 1 : -1;
        if (distance > travel) {
          x += dx / distance * travel;
          y += dy / distance * travel;
          break;
        }
        x = tx;
        y = ty;
        travel -= distance;
        leg++;
      }
      const arrived = leg === order.route.length;
      step += dt * 18;
      const pose = drawPerson(r, x, y, arrived ? order.facing : facing, arrived ? 0 : Math.sin(step),
        order.carrying ? "folder" : arrived ? "reach" : undefined, step / 18);
      return { ...pose, arrived };
    }
    if (paused) {
      return drawPerson(r, x, y, facing, 0, holdingMug ? "coffee" : undefined, activity, chuckle);
    }
    if (activity > 0) {
      activity = Math.max(0, activity - dt);
      const task = stops[stop];
      const pose = drawPerson(r, x, y, task.facing, 0, task.action === "coffee" && !coffeeAvailable ? undefined : task.action, activity);
      if (activity === 0) {
        returning = true;
        target = aisle;
      }
      return pose;
    }

    const dx = target[0] - x;
    const dy = target[1] - y;
    const remaining = Math.hypot(dx, dy);
    const travel = dt * 19;
    if (remaining <= travel) {
      [x, y] = target;
      if (returning) {
        tripsUntilCoffee -= 1;
        if (tripsUntilCoffee === 0) {
          stop = coffeeStop;
          tripsUntilCoffee = 3 + Math.floor(Math.random() * 2);
        } else {
          stop = stop === coffeeStop
            ? Math.floor(Math.random() * coffeeStop)
            : (stop + 1 + Math.floor(Math.random() * (coffeeStop - 1))) % coffeeStop;
        }
        returning = false;
        target = stops[stop].at;
      } else {
        facing = stops[stop].facing;
        activity = stop === coffeeStop ? sipDuration : 2.6 + Math.random() * 2;
      }
    } else {
      x += (dx / remaining) * travel;
      y += (dy / remaining) * travel;
      if (Math.abs(dx - dy) > 1) facing = dx > dy ? 1 : -1;
    }

    step += dt * 11;
    return drawPerson(r, x, y, facing, Math.sin(step));
  };
}

function drawPerson(
  r: Raster, x: number, y: number, facing: number, stride: number,
  action?: Gesture, time = 0, chuckle = 0,
) {
  const [px, py] = iso(Math.round(x), Math.round(y), 1);
  const bob = Math.round(Math.abs(stride)) + chuckle;
  const standingTop = py - 47;
  const head = standingTop - bob;
  const shoulder = py - 36 - bob;
  const hips = py - 20;
  const gait = Math.round(stride * 4);

  r.rect(px - 8, py, 16, 2, C.CHAR_L);
  // Slightly fuller upper legs taper to the ankle through each stride.
  r.poly([
    [px - 6, hips], [px, hips], [px - 1 + gait, py - 1], [px - 5 + gait, py - 1],
  ], C.BLACK);
  r.poly([
    [px, hips], [px + 6, hips], [px + 6 - gait, py - 1], [px + 2 - gait, py - 1],
  ], C.CHAR_R);
  r.line(px + 4, hips + 2, px + 5 - gait, py - 1, C.METAL_L);
  r.line(px - 5 + gait, py, px - 1 + gait, py, C.BLACK);
  r.line(px + 2 - gait, py, px + 7 - gait, py, C.BLACK);

  // Wider shoulders and upper sleeves taper into a fitted black hoodie.
  r.poly([
    [px - 5, shoulder], [px + 5, shoulder], [px + 9, shoulder + 3],
    [px + 8, shoulder + 8], [px + 5, hips + 2], [px - 5, hips + 2],
    [px - 8, shoulder + 8], [px - 9, shoulder + 3],
  ], C.CHAR_R);
  r.line(px - 8, shoulder + 4, px - 5, hips, C.METAL_L);
  r.line(px + 7, shoulder + 4, px + 5, hips + 1, C.BLACK);
  r.line(px - 4, shoulder, px, shoulder + 3, C.METAL_R);
  r.line(px, shoulder + 3, px + 4, shoulder, C.BLACK);
  const logoX = px + facing;
  const logoY = shoulder + 6;
  r.line(logoX - 2, logoY + 2, logoX - 2, logoY + 1, C.PAPER);
  r.line(logoX - 1, logoY, logoX, logoY + 1, C.PAPER);
  r.line(logoX, logoY + 1, logoX + 1, logoY + 2, C.PAPER);
  r.line(logoX + 2, logoY + 1, logoX + 2, logoY, C.PAPER);

  // Side-parted hair, cheek highlight and a slightly turned face.
  r.rect(px - 4, head + 2, 9, 8, C.SKIN);
  r.rect(px + facing, head + 3, 3, 6, C.SKIN_HI);
  r.line(px - 3, head + 9, px + 3, head + 9, C.SKIN_SHADOW);
  r.rect(px - 4, head, 8, 3, C.BLACK);
  r.rect(px - 2 - facing * 2, head + 2, 3, 4, C.CHAR_L);
  r.px(px + facing * 3, head + 5, C.LINE);
  r.rect(px - 2, head + 10, 4, 2, C.SKIN_SHADOW);

  if (chuckle) r.line(px + facing, head + 7, px + facing * 3, head + 7, C.LINE);

  const reach = action ? 12 : 9 + Math.round(gait / 2);
  const raise = action === "coffee" ? Math.max(0, Math.min(1, (sipDuration - time) / 0.8, time / 0.8)) : 0;
  const handX = action === "coffee" ? Math.round(coffeePosition[0] + (px + facing * 4 - coffeePosition[0]) * raise) : px + facing * reach;
  const handY = action === "coffee"
    ? Math.round(coffeePosition[1] + (head + 11 - coffeePosition[1]) * raise)
    : action ? py - 26 + Math.round(Math.sin(time * 12)) : hips + 2;
  r.poly([
    [px + facing * 6, shoulder + 3], [px + facing * 9, shoulder + 4],
    [handX + facing, handY], [handX - facing * 2, handY + 2],
  ], C.BLACK);
  r.line(px + facing * 8, shoulder + 5, handX, handY, C.METAL_L);
  r.rect(handX - 1, handY, 2, 2, C.SKIN);

  if (action === "coffee") drawMug(r, handX, handY, facing);
  if (action === "folder") {
    r.rect(handX - 3, handY - 5, 6, 5, C.CORK);
    r.line(handX - 2, handY - 5, handX + 2, handY - 5, C.PAPER);
  }
  if (action === "inspect") r.rect(handX, handY - 4, 3, 4, C.PAPER);
  if (action === "type") {
    r.rect(handX - 3, handY + 2, 5, 1, C.BLACK);
    r.px(handX - 2, handY + 2, C.SCREEN_TXT);
  }
  if (action === "water") {
    r.rect(handX, handY - 2, 4, 3, C.GREEN);
    const drop = Math.floor(time * 12) % 5;
    r.px(handX + facing * 4, handY + drop, C.NEON_B);
  }
  return { x: px, top: standingTop, bottom: py, arrived: false, coffee: action === "coffee" && raise > 0.75 };
}
