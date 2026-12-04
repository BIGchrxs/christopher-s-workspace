export const COURSE_WIDTH = 320;
export const COURSE_HEIGHT = 176;
export const TRACK_HEIGHT = 164;
export const PIP_X = 74;

const PIP_RADIUS = 7;
export const GATE_WIDTH = 22;
const GATE_SPACING = 108;
const SPARK_RADIUS = 4;
const GRAVITY = 460;
const LIFT = -151;

type Gate = {
  x: number;
  center: number;
  gap: number;
  phase: number;
  scored: boolean;
  spark: boolean;
};

export type Flight = {
  y: number;
  velocity: number;
  elapsed: number;
  score: number;
  cleared: number;
  gates: Gate[];
};

function makeGate(x: number, cleared: number): Gate {
  return {
    x,
    center: 79 + Math.random() * 48 - 24,
    gap: Math.max(65, 92 - cleared * 1.6),
    phase: Math.random() * Math.PI * 2,
    scored: false,
    spark: true,
  };
}

export function startFlight(): Flight {
  const first: Gate = { x: 218, center: 82, gap: 96, phase: 0, scored: false, spark: true };
  return { y: 82, velocity: 0, elapsed: 0, score: 0, cleared: 0, gates: [first, makeGate(first.x + GATE_SPACING, 0)] };
}

export function flap(flight: Flight) {
  flight.velocity = LIFT;
}

export function gateOpening(gate: Gate, elapsed: number) {
  const center = gate.center + Math.sin(elapsed * 1.8 + gate.phase) * 9;
  return { center, top: center - gate.gap / 2, bottom: center + gate.gap / 2 };
}

export function advanceFlight(flight: Flight, seconds: number): boolean {
  flight.elapsed += seconds;
  flight.velocity += GRAVITY * seconds;
  flight.y += flight.velocity * seconds;

  if (flight.y - PIP_RADIUS <= 0 || flight.y + PIP_RADIUS >= TRACK_HEIGHT) return false;

  const speed = 80 + Math.min(42, flight.cleared * 3);
  for (const gate of flight.gates) {
    gate.x -= speed * seconds;
    const { center, top, bottom } = gateOpening(gate, flight.elapsed);
    const overlapsGate = PIP_X + PIP_RADIUS > gate.x && PIP_X - PIP_RADIUS < gate.x + GATE_WIDTH;
    if (overlapsGate && (flight.y - PIP_RADIUS < top || flight.y + PIP_RADIUS > bottom)) return false;

    const sparkDistance = Math.hypot(PIP_X - gate.x - GATE_WIDTH / 2, flight.y - center);
    if (gate.spark && sparkDistance < PIP_RADIUS + SPARK_RADIUS) {
      gate.spark = false;
      flight.score += 2;
    }
    if (!gate.scored && gate.x + GATE_WIDTH < PIP_X - PIP_RADIUS) {
      gate.scored = true;
      flight.score += 1;
      flight.cleared += 1;
    }
  }

  if (flight.gates[0].x + GATE_WIDTH < 0) flight.gates.shift();
  const last = flight.gates[flight.gates.length - 1];
  if (last.x + GATE_SPACING <= COURSE_WIDTH + GATE_WIDTH) {
    flight.gates.push(makeGate(last.x + GATE_SPACING, flight.cleared));
  }
  return true;
}
