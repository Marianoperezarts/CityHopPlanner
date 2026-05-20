import { useEffect, useState } from "react";

export type SavedTrip = {
  id: string;
  name: string;
  stops: string[];
  createdAt: number;
};

const KEY = "transit-saved-trips-v1";

export function useSavedTrips() {
  const [trips, setTrips] = useState<SavedTrip[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setTrips(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (next: SavedTrip[]) => {
    setTrips(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const save = (name: string, stops: string[]) => {
    const next: SavedTrip = {
      id: crypto.randomUUID(),
      name,
      stops,
      createdAt: Date.now(),
    };
    persist([next, ...trips]);
    return next;
  };

  const remove = (id: string) => persist(trips.filter((t) => t.id !== id));

  return { trips, save, remove };
}
