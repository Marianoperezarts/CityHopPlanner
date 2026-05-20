import { useMemo, useState } from "react";
import { CITIES, LEGS, cityById } from "@/data/transit";
import { formatDuration } from "@/lib/planner";
import { Clock } from "lucide-react";

export function Schedules({ onHighlight }: { onHighlight: (id: string | null) => void }) {
  const [from, setFrom] = useState("ams");

  const departures = useMemo(() => {
    const items = LEGS.filter((l) => l.from === from).flatMap((l) =>
      l.departures.map((time) => ({ time, leg: l })),
    );
    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [from]);

  return (
    <div className="space-y-4">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.2em] text-primary/80">Live board</p>
        <h2 className="mt-1 font-display text-2xl font-semibold">Departures</h2>
      </div>

      <select
        value={from}
        onChange={(e) => {
          setFrom(e.target.value);
          onHighlight(e.target.value);
        }}
        className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm font-medium focus:border-primary focus:outline-none"
      >
        {CITIES.map((c) => (
          <option key={c.id} value={c.id}>
            From {c.name} — {c.area}
          </option>
        ))}
      </select>

      <div className="overflow-hidden rounded-lg border border-line">
        <div className="grid grid-cols-[64px_1fr_auto] gap-3 border-b border-line bg-surface-elevated px-3 py-2 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>Dep</span>
          <span>Destination · Line</span>
          <span>Dur</span>
        </div>
        <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto bg-surface/40">
          {departures.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              No scheduled departures from this hub.
            </li>
          )}
          {departures.map(({ time, leg }, i) => (
            <li
              key={i}
              className="grid grid-cols-[64px_1fr_auto] items-center gap-3 px-3 py-2 text-sm transition hover:bg-surface-elevated/60"
              onMouseEnter={() => onHighlight(leg.to)}
            >
              <span className="font-mono font-semibold text-primary">{time}</span>
              <div className="min-w-0">
                <p className="truncate font-display font-semibold">{cityById(leg.to).name}</p>
                <p className="truncate text-xs text-muted-foreground">{leg.line}</p>
              </div>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock size={11} /> {formatDuration(leg.durationMin)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
