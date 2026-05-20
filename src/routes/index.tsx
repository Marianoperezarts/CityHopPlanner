import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bookmark, Clock, Compass, Map as MapIcon, Route as RouteIcon, Train } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { MapView } from "@/components/MapView";
import { TripPlanner } from "@/components/TripPlanner";
import { Schedules } from "@/components/Schedules";
import { SavedTrips } from "@/components/SavedTrips";
import { planJourney } from "@/lib/planner";
import { CITIES } from "@/data/transit";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Transit Atlas NYC — Smart Subway Planner" },
      {
        name: "description",
        content:
          "Plan multi-stop NYC subway journeys with live schedules, route maps, and a personal trip library. From Barnes & Noble to Barclays Center in minutes.",
      },
      { property: "og:title", content: "Transit Atlas NYC — Smart Subway Planner" },
      {
        property: "og:description",
        content: "Plan multi-stop NYC subway journeys with live schedules and an interactive map.",
      },
    ],
  }),
  component: Index,
});

type Tab = "plan" | "schedules" | "saved";

function Index() {
  const [stops, setStops] = useState<string[]>(["bn-union", "barclays"]);
  const [tab, setTab] = useState<Tab>("plan");
  const [highlight, setHighlight] = useState<string | null>(null);

  const journey = useMemo(() => planJourney(stops), [stops]);

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-[440px_1fr]">
        {/* Left panel */}
        <aside className="flex min-h-0 flex-col border-r border-line bg-background/60 backdrop-blur">
          <Tabs tab={tab} setTab={setTab} />
          <div className="flex-1 overflow-y-auto p-6">
            {tab === "plan" && (
              <TripPlanner
                stops={stops}
                setStops={setStops}
                onJourney={() => {}}
                onHighlight={setHighlight}
              />
            )}
            {tab === "schedules" && <Schedules onHighlight={setHighlight} />}
            {tab === "saved" && (
              <SavedTrips
                onLoad={(s) => {
                  setStops(s);
                  setTab("plan");
                }}
              />
            )}
          </div>
          <Footer />
        </aside>

        {/* Right: map */}
        <section className="relative min-h-[60vh] lg:min-h-0">
          <MapView journey={tab === "plan" ? journey : null} highlightedCity={highlight} />
          <MapBadge />
        </section>
      </main>

      <Toaster theme="dark" />
    </div>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-line bg-background/80 px-6 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow">
          <Compass size={18} strokeWidth={2.4} />
        </div>
        <div>
          <p className="font-display text-base font-bold leading-tight">Transit Atlas</p>
          <p className="font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            NYC · MTA Subway
          </p>
        </div>
      </div>
      <div className="hidden items-center gap-6 md:flex">
        <Stat icon={<Train size={12} />} label="Stops" value={CITIES.length.toString()} />
        <Stat icon={<RouteIcon size={12} />} label="Lines" value="24+" />
        <Stat icon={<Clock size={12} />} label="Status" value="Live" />
      </div>
    </header>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-primary">{icon}</span>
      <div className="text-xs">
        <span className="text-muted-foreground">{label} </span>
        <span className="font-display font-semibold text-foreground">{value}</span>
      </div>
    </div>
  );
}

function Tabs({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const items: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "plan", label: "Plan", icon: <RouteIcon size={14} /> },
    { id: "schedules", label: "Schedules", icon: <Clock size={14} /> },
    { id: "saved", label: "Saved", icon: <Bookmark size={14} /> },
  ];
  return (
    <div className="flex gap-1 border-b border-line bg-surface/40 p-2">
      {items.map((it) => {
        const active = it.id === tab;
        return (
          <button
            key={it.id}
            onClick={() => setTab(it.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 font-display text-xs font-semibold uppercase tracking-[0.15em] transition ${
              active
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
            }`}
          >
            {it.icon}
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

function Footer() {
  return (
    <div className="border-t border-line px-6 py-3 text-[11px] text-muted-foreground">
      Demo data. Built with TanStack Start, Leaflet & OpenStreetMap.
    </div>
  );
}

function MapBadge() {
  return (
    <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1.5 backdrop-blur">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
      </span>
      <span className="font-display text-[10px] uppercase tracking-[0.2em] text-foreground/80">
        <MapIcon size={10} className="mr-1 inline" /> Network online
      </span>
    </div>
  );
}
