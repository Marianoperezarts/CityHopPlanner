export type Stop = {
  id: string;
  name: string;
  area: string;
  coords: [number, number]; // [lat, lng]
};

export type TransitMode = "subway" | "bus" | "ferry" | "walk";

export type Leg = {
  from: string;
  to: string;
  mode: TransitMode;
  line: string;       // e.g. "4·5·6", "N·R·W"
  color: string;      // line color
  durationMin: number;
  fareUSD: number;
  departures: string[];
};

// Curated NYC landmarks + transit hubs
export const CITIES: Stop[] = [
  { id: "bn-union", name: "Barnes & Noble Union Sq", area: "Manhattan · Union Square", coords: [40.7359, -73.9911] },
  { id: "barclays", name: "Barclays Center", area: "Brooklyn · Atlantic Av", coords: [40.6826, -73.9754] },
  { id: "times", name: "Times Square", area: "Manhattan · Midtown", coords: [40.758, -73.9855] },
  { id: "grand-central", name: "Grand Central", area: "Manhattan · Midtown East", coords: [40.7527, -73.9772] },
  { id: "penn", name: "Penn Station", area: "Manhattan · Midtown West", coords: [40.7506, -73.9935] },
  { id: "wtc", name: "World Trade Center", area: "Manhattan · Financial District", coords: [40.7115, -74.0134] },
  { id: "brooklyn-br", name: "Brooklyn Bridge–City Hall", area: "Manhattan · Civic Center", coords: [40.7131, -74.0041] },
  { id: "dumbo", name: "DUMBO · York St", area: "Brooklyn · DUMBO", coords: [40.7033, -73.9866] },
  { id: "williamsburg", name: "Williamsburg · Bedford Av", area: "Brooklyn · Williamsburg", coords: [40.7173, -73.9568] },
  { id: "prospect", name: "Prospect Park", area: "Brooklyn · Prospect Park", coords: [40.6614, -73.9628] },
  { id: "coney", name: "Coney Island", area: "Brooklyn · Coney Island", coords: [40.5755, -73.9707] },
  { id: "yankee", name: "Yankee Stadium", area: "Bronx · 161 St", coords: [40.8276, -73.9252] },
  { id: "central-park", name: "Central Park · 59 St", area: "Manhattan · Midtown", coords: [40.7681, -73.9819] },
  { id: "harlem", name: "Harlem · 125 St", area: "Manhattan · Harlem", coords: [40.8075, -73.9456] },
  { id: "lic", name: "Long Island City · Court Sq", area: "Queens · LIC", coords: [40.7472, -73.9453] },
  { id: "jfk", name: "JFK Airport · Jamaica", area: "Queens · Jamaica", coords: [40.7019, -73.8088] },
];

const D = (startMin: number, count: number, every: number) =>
  Array.from({ length: count }, (_, i) => {
    const m = startMin + i * every;
    const h = Math.floor(m / 60) % 24;
    const mm = m % 60;
    return `${h.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}`;
  });

// Subway line colors (MTA)
const C = {
  green: "#00933C",   // 4·5·6
  red: "#EE352E",     // 1·2·3
  yellow: "#FCCC0A",  // N·Q·R·W
  blue: "#0039A6",    // A·C·E
  orange: "#FF6319",  // B·D·F·M
  brown: "#996633",   // J·Z
  lime: "#6CBE45",    // G
  gray: "#A7A9AC",    // L (light gray often shown)
  purple: "#B933AD",  // 7
};

export const LEGS: Leg[] = [
  // Star route — B&N Union Sq → Barclays Center via 4/5
  { from: "bn-union", to: "barclays", mode: "subway", line: "4·5", color: C.green, durationMin: 12, fareUSD: 2.9, departures: D(5 * 60, 60, 6) },
  { from: "bn-union", to: "barclays", mode: "subway", line: "N·R·W", color: C.yellow, durationMin: 16, fareUSD: 2.9, departures: D(5 * 60 + 3, 50, 8) },

  // Union Sq hub
  { from: "bn-union", to: "times", mode: "subway", line: "N·Q·R·W", color: C.yellow, durationMin: 7, fareUSD: 2.9, departures: D(5 * 60, 60, 5) },
  { from: "bn-union", to: "grand-central", mode: "subway", line: "4·5·6", color: C.green, durationMin: 6, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },
  { from: "bn-union", to: "williamsburg", mode: "subway", line: "L", color: C.gray, durationMin: 9, fareUSD: 2.9, departures: D(5 * 60, 60, 5) },
  { from: "bn-union", to: "wtc", mode: "subway", line: "4·5", color: C.green, durationMin: 11, fareUSD: 2.9, departures: D(5 * 60, 60, 6) },

  // Times Square
  { from: "times", to: "penn", mode: "subway", line: "1·2·3", color: C.red, durationMin: 3, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },
  { from: "times", to: "central-park", mode: "subway", line: "N·Q·R·W", color: C.yellow, durationMin: 5, fareUSD: 2.9, departures: D(5 * 60, 60, 5) },
  { from: "times", to: "grand-central", mode: "subway", line: "7", color: C.purple, durationMin: 4, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },
  { from: "times", to: "lic", mode: "subway", line: "7", color: C.purple, durationMin: 10, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },

  // Grand Central
  { from: "grand-central", to: "harlem", mode: "subway", line: "4·5·6", color: C.green, durationMin: 14, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },
  { from: "grand-central", to: "yankee", mode: "subway", line: "4", color: C.green, durationMin: 22, fareUSD: 2.9, departures: D(5 * 60, 40, 8) },

  // Penn
  { from: "penn", to: "wtc", mode: "subway", line: "A·C·E", color: C.blue, durationMin: 10, fareUSD: 2.9, departures: D(5 * 60, 60, 5) },

  // WTC / Brooklyn Bridge
  { from: "wtc", to: "brooklyn-br", mode: "walk", line: "Walk", color: C.gray, durationMin: 8, fareUSD: 0, departures: D(0, 1, 1) },
  { from: "brooklyn-br", to: "dumbo", mode: "subway", line: "A·C", color: C.blue, durationMin: 5, fareUSD: 2.9, departures: D(5 * 60, 60, 6) },
  { from: "wtc", to: "dumbo", mode: "subway", line: "A·C", color: C.blue, durationMin: 7, fareUSD: 2.9, departures: D(5 * 60, 60, 6) },

  // DUMBO / Brooklyn
  { from: "dumbo", to: "barclays", mode: "subway", line: "B·Q", color: C.orange, durationMin: 10, fareUSD: 2.9, departures: D(5 * 60, 50, 7) },
  { from: "barclays", to: "prospect", mode: "subway", line: "B·Q", color: C.orange, durationMin: 6, fareUSD: 2.9, departures: D(5 * 60, 60, 6) },
  { from: "prospect", to: "coney", mode: "subway", line: "Q", color: C.yellow, durationMin: 35, fareUSD: 2.9, departures: D(5 * 60, 30, 10) },
  { from: "barclays", to: "coney", mode: "subway", line: "D·N·Q", color: C.orange, durationMin: 45, fareUSD: 2.9, departures: D(5 * 60, 30, 10) },

  // Williamsburg / LIC / Queens
  { from: "williamsburg", to: "lic", mode: "subway", line: "G", color: C.lime, durationMin: 12, fareUSD: 2.9, departures: D(5 * 60, 40, 8) },
  { from: "williamsburg", to: "barclays", mode: "subway", line: "G→B·Q", color: C.lime, durationMin: 22, fareUSD: 2.9, departures: D(5 * 60, 40, 8) },
  { from: "lic", to: "grand-central", mode: "subway", line: "7", color: C.purple, durationMin: 6, fareUSD: 2.9, departures: D(5 * 60, 60, 4) },

  // Harlem / Bronx
  { from: "harlem", to: "yankee", mode: "subway", line: "4·D", color: C.green, durationMin: 8, fareUSD: 2.9, departures: D(5 * 60, 50, 6) },

  // JFK
  { from: "jfk", to: "wtc", mode: "subway", line: "AirTrain → E", color: C.blue, durationMin: 55, fareUSD: 11.15, departures: D(5 * 60, 30, 15) },
  { from: "jfk", to: "barclays", mode: "subway", line: "AirTrain → A", color: C.blue, durationMin: 58, fareUSD: 11.15, departures: D(5 * 60, 30, 15) },
];

// Reverse legs
const reverse: Leg[] = LEGS.map((l) => ({
  ...l,
  from: l.to,
  to: l.from,
  departures: D(5 * 60 + 4, l.departures.length, Math.max(4, Math.round(60 / Math.max(1, l.departures.length / 10)))),
}));
LEGS.push(...reverse);

export const cityById = (id: string) => CITIES.find((c) => c.id === id)!;
