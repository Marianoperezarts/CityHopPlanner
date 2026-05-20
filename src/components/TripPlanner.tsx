import { ArrowRight, Bookmark, Plus, Train, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CITIES, cityById } from "@/data/transit";
import { formatDuration, planJourney, type Journey } from "@/lib/planner";
import { useSavedTrips } from "@/hooks/use-saved-trips";
import { toast } from "sonner";

type Props = {
  stops: string[];
  setStops: (s: string[]) => void;
  onJourney: (j: Journey | null) => void;
  onHighlight: (cityId: string | null) => void;
};

export function TripPlanner({ stops, setStops, onJourney, onHighlight }: Props) {
  const journey = useMemo(() => planJourney(stops), [stops]);
  const [name, setName] = useState("");
  const { save } = useSavedTrips();

  // emit upward
  useMemo(() => onJourney(journey), [journey]); // eslint-disable-line

  const update = (i: number, val: string) => {
    const next = [...stops];
    next[i] = val;
    setStops(next);
  };
  const add = () => setStops([...stops, CITIES[0].id]);
  const remove = (i: number) => stops.length > 2 && setStops(stops.filter((_, idx) => idx !== i));

  const handleSave = () => {
    if (!journey) return;
    const label = name.trim() || stops.map((s) => cityById(s).name).join(" → ");
    save(label, stops);
    setName("");
    toast.success("Trip saved", { description: label });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.2em] text-primary/80">Itinerary</p>
        <h2 className="mt-1 font-display text-2xl font-semibold">Plan your route</h2>
      </div>

      <div className="space-y-2">
        {stops.map((stop, i) => (
          <div key={i} className="group flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-elevated font-display text-sm text-primary">
              {i + 1}
            </div>
            <select
              value={stop}
              onChange={(e) => update(i, e.target.value)}
              onFocus={() => onHighlight(stop)}
              className="flex-1 rounded-md border border-line bg-surface px-3 py-2 text-sm font-medium text-foreground transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.area}
                </option>
              ))}
            </select>
            {stops.length > 2 && (
              <button
                onClick={() => remove(i)}
                className="rounded-md p-2 text-muted-foreground opacity-0 transition hover:bg-surface-elevated hover:text-foreground group-hover:opacity-100"
                aria-label="Remove stop"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
        <button
          onClick={add}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-line py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-primary"
        >
          <Plus size={14} /> Add city
        </button>
      </div>

      {journey ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-4">
            <div>
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Total
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-gradient">
                {formatDuration(journey.totalMin)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                From
              </p>
              <p className="mt-1 font-display text-2xl font-semibold">
                ${journey.totalEUR}
              </p>
            </div>
          </div>

          <ol className="space-y-2">
            {journey.legs.map((leg, i) => {
              const from = cityById(leg.from);
              const to = cityById(leg.to);
              return (
                <li
                  key={i}
                  className="rounded-lg border border-line bg-surface/60 p-3 transition hover:border-primary/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-display font-semibold">{from.name}</span>
                      <ArrowRight size={14} className="text-primary" />
                      <span className="font-display font-semibold">{to.name}</span>
                    </div>
                    <span className="font-display text-xs text-muted-foreground">
                      {formatDuration(leg.durationMin)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Train size={12} className="text-primary/80" />
                      {leg.line}
                    </span>
                    <span>${leg.fareUSD}</span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Trip name (optional)"
              className="flex-1 rounded-md border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-display text-sm font-semibold text-primary-foreground shadow-glow transition hover:bg-primary-glow"
            >
              <Bookmark size={14} /> Save
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-line p-4 text-sm text-muted-foreground">
          No direct or one-stop connection found for this combination. Try adjacent cities.
        </div>
      )}
    </div>
  );
}
