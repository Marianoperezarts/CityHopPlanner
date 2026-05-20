import { LEGS, cityById, type Leg } from "@/data/transit";

export type Journey = {
  legs: Leg[];
  totalMin: number;
  totalEUR: number;
};

// Dijkstra-ish multi-city search across stops list (in order)
export function planJourney(stops: string[]): Journey | null {
  if (stops.length < 2) return null;
  const legs: Leg[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i];
    const to = stops[i + 1];
    const direct = LEGS.find((l) => l.from === from && l.to === to);
    if (direct) {
      legs.push(direct);
      continue;
    }
    // try one-hop via intermediate
    const hop = findOneHop(from, to);
    if (!hop) return null;
    legs.push(...hop);
  }
  return {
    legs,
    totalMin: legs.reduce((s, l) => s + l.durationMin, 0),
    totalEUR: legs.reduce((s, l) => s + l.fareUSD, 0),
  };
}

function findOneHop(from: string, to: string): Leg[] | null {
  const first = LEGS.filter((l) => l.from === from);
  let best: Leg[] | null = null;
  for (const a of first) {
    const b = LEGS.find((l) => l.from === a.to && l.to === to);
    if (b) {
      const candidate = [a, b];
      if (!best || sumMin(candidate) < sumMin(best)) best = candidate;
    }
  }
  return best;
}

const sumMin = (ls: Leg[]) => ls.reduce((s, l) => s + l.durationMin, 0);

export function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`;
}

export function routeCoords(legs: Leg[]): [number, number][] {
  const pts: [number, number][] = [];
  legs.forEach((l, i) => {
    if (i === 0) pts.push(cityById(l.from).coords);
    pts.push(cityById(l.to).coords);
  });
  return pts;
}
