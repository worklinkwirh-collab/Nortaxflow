import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { WorldMap } from "@/components/WorldMap";
import { resolvePlace } from "@/lib/geo";

export const Route = createFileRoute("/_site/flight-tracking")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/flight-tracking" },
      { title: "Live Flight Tracking — NORTAX ✈️" },
      { name: "description", content: "Track a flight in real time on a world map. Enter origin and destination (city or IATA) to see the ✈️ in motion." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    from: (s.from as string) || "",
    to: (s.to as string) || "",
    flight: (s.flight as string) || "",
  }),
  component: FlightTracker,
});

function FlightTracker() {
  const { from, to, flight } = Route.useSearch();
  const [origin, setOrigin] = useState(from);
  const [destination, setDestination] = useState(to);
  const [flightNo, setFlightNo] = useState(flight);
  const [active, setActive] = useState(Boolean(from && to));
  const [progress, setProgress] = useState(0.15);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 1 ? 0.05 : p + 0.004));
    }, 120);
    return () => clearInterval(id);
  }, [active]);

  const o = useMemo(() => resolvePlace(origin), [origin]);
  const d = useMemo(() => resolvePlace(destination), [destination]);
  const ready = active && o && d;

  return (
    <section className="mx-auto max-w-5xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-widest">✈️  LIVE FLIGHT TRACKING</div>
      <h1 className="mt-2 text-3xl sm:text-4xl font-light">Watch your flight cross the map.</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter origin and destination (city name or IATA code) to render a live map view.</p>

      <form
        onSubmit={(e) => { e.preventDefault(); setActive(true); setProgress(0.1); }}
        className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <input placeholder="Flight # (e.g. BA284)" value={flightNo} onChange={(e) => setFlightNo(e.target.value)} className="input" />
        <input placeholder="From (city or IATA)" value={origin} onChange={(e) => setOrigin(e.target.value)} className="input" />
        <input placeholder="To (city or IATA)" value={destination} onChange={(e) => setDestination(e.target.value)} className="input" />
        <button className="rounded-md bg-primary px-6 py-2.5 text-sm text-primary-foreground">Track ✈️</button>
      </form>

      {active && (!o || !d) && (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          Couldn't resolve {!o ? `“${origin}”` : ""}{!o && !d ? " or " : ""}{!d ? `“${destination}”` : ""}. Try a major IATA code like JFK, LHR, DXB, SIN.
        </div>
      )}

      {ready && (
        <div className="mt-8 space-y-4">
          <WorldMap
            origin={o}
            destination={d}
            progress={progress}
            marker="plane"
            originLabel={o.label}
            destinationLabel={d.label}
          />
          <div className="grid gap-4 sm:grid-cols-4 text-sm">
            <Card label="Flight">{flightNo || "—"}</Card>
            <Card label="Departure">{o.label}</Card>
            <Card label="Arrival">{d.label}</Card>
            <Card label="Status"><span className="text-primary">In flight · {Math.round(progress * 100)}%</span></Card>
          </div>
        </div>
      )}
      <style>{`.input{background:var(--input);border:1px solid var(--border);color:var(--foreground);border-radius:8px;padding:10px 14px;width:100%;outline:none}.input:focus{border-color:var(--ring)}`}</style>
    </section>
  );
}

function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-foreground">{children}</div>
    </div>
  );
}
