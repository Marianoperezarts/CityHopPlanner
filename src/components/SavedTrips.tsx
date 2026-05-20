import { Bookmark, Trash2 } from "lucide-react";
import { cityById } from "@/data/transit";
import { useSavedTrips } from "@/hooks/use-saved-trips";
import { toast } from "sonner";

type Props = {
  onLoad: (stops: string[]) => void;
};

export function SavedTrips({ onLoad }: Props) {
  const { trips, remove } = useSavedTrips();

  return (
    <div className="space-y-4">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.2em] text-primary/80">Library</p>
        <h2 className="mt-1 font-display text-2xl font-semibold">Saved trips</h2>
      </div>

      {trips.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line py-10 text-center">
          <Bookmark className="text-primary/60" />
          <p className="max-w-[24ch] text-sm text-muted-foreground">
            Plan a route and save it. It'll live here, ready to replay.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {trips.map((trip) => (
            <li
              key={trip.id}
              className="group rounded-lg border border-line bg-surface/60 p-3 transition hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => {
                    onLoad(trip.stops);
                    toast.success("Trip loaded");
                  }}
                  className="flex-1 text-left"
                >
                  <p className="font-display font-semibold">{trip.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {trip.stops.map((s) => cityById(s).name).join(" → ")}
                  </p>
                  <p className="mt-1 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {new Date(trip.createdAt).toLocaleDateString()} · {trip.stops.length} stops
                  </p>
                </button>
                <button
                  onClick={() => remove(trip.id)}
                  className="rounded-md p-2 text-muted-foreground opacity-0 transition hover:bg-surface-elevated hover:text-destructive group-hover:opacity-100"
                  aria-label="Delete trip"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
