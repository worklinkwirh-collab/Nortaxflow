import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { db, type Shipment, type ShipmentStage } from "@/lib/data-store";
import { WorldMap } from "@/components/WorldMap";
import { resolvePlace } from "@/lib/geo";

export const Route = createFileRoute("/_site/tracking")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/tracking" },
      { title: "Track Shipment 📦 — Nortax Global" },
      { name: "description", content: "Live shipment and vehicle export tracking with a world-map view showing 📦 along your route." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({ tn: (s.tn as string) || "" }),
  component: Tracking,
});

const FLOW: ShipmentStage[] = ["requested", "approved", "processing", "in_transit", "customs", "delivered"];
const LABEL: Record<ShipmentStage, string> = {
  requested: "Reserved", approved: "Approved", processing: "Processing",
  in_transit: "In transit", customs: "Customs", delivered: "Delivered", rejected: "Rejected",
};

function Tracking() {
  const { tn } = Route.useSearch();
  const [query, setQuery] = useState(tn);
  const [result, setResult] = useState<Shipment | null | undefined>(undefined);

  useEffect(() => { if (tn) lookup(tn); }, [tn]);

  async function lookup(t: string) {
    if (!t.trim()) { setResult(undefined); return; }
    const found = await db.findByTracking(t.trim());
    setResult(found);
  }

  return (
    <section className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-widest">📦  LIVE SHIPMENT TRACKING</div>
      <h1 className="mt-2 text-3xl sm:text-4xl font-light">Track your shipment.</h1>
      <p className="mt-2 text-sm sm:text-base text-muted-foreground">Enter a tracking number issued by NORTAX. Looking for a flight? <Link to="/flight-tracking" className="text-primary">Track flights ✈️</Link>.</p>

      <form onSubmit={(e) => { e.preventDefault(); lookup(query); }} className="mt-7 sm:mt-8 flex flex-col sm:flex-row gap-3">
        <input
          value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. ST1A2B3C4D"
          className="flex-1 rounded-md border border-border bg-card px-4 py-3 font-mono outline-none focus:border-primary text-sm sm:text-base"
        />
        <button className="rounded-md bg-primary px-6 py-3 sm:py-0 text-primary-foreground font-medium">Track</button>
      </form>

      {result === null && (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No shipment found with that tracking number.
        </div>
      )}

      {result && <Result s={result} />}
    </section>
  );
}

function Result({ s }: { s: Shipment }) {
  const isRejected = s.stage === "rejected";
  const idx = FLOW.indexOf(s.stage);
  const progress = isRejected ? 0 : idx >= 0 ? idx / (FLOW.length - 1) : 0;

  const o = useMemo(() => resolvePlace(s.origin), [s.origin]);
  const d = useMemo(() => resolvePlace(s.destination), [s.destination]);

  return (
    <div className="mt-8 sm:mt-10 rounded-2xl border border-border bg-card p-5 sm:p-8 space-y-8">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <div className="text-[10px] sm:text-xs tracking-[0.2em] text-primary uppercase">Tracking</div>
          <div className="mt-1 font-mono text-lg sm:text-xl break-all">{s.trackingNumber}</div>
        </div>
        <span className={`rounded-full px-3 py-1 text-[10px] sm:text-xs uppercase tracking-wider ${
          isRejected ? "bg-red-500/10 text-red-400" : s.stage === "delivered" ? "bg-emerald-500/10 text-emerald-500" : "bg-primary/10 text-primary"
        }`}>{LABEL[s.stage]}</span>
      </div>

      {o && d ? (
        <WorldMap origin={o} destination={d} progress={progress} marker="box" originLabel={o.label} destinationLabel={d.label} />
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-secondary/50 p-6 text-sm text-muted-foreground">
          Map preview unavailable — origin/destination not recognized. Stage progress shown below.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-sm">
        <Field label="Origin">{s.origin}</Field>
        <Field label="Destination">{s.destination}</Field>
        <Field label="Customer">{s.customerName}</Field>
        <Field label="Booked">{new Date(s.createdAt).toLocaleDateString()}</Field>
      </div>

      <div>
        <div className="flex items-center justify-between text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground mb-2">
          <span>{LABEL.requested}</span><span>{LABEL.delivered}</span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-primary/60 transition-all duration-700" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      {!isRejected && (
        <div>
          <div className="text-[10px] sm:text-xs tracking-[0.2em] text-primary mb-4 uppercase">Progress</div>
          <ol className="relative border-l border-border ml-3 space-y-5">
            {FLOW.map((st, i) => {
              const reached = idx >= i;
              const current = idx === i;
              const stamp = [...s.updates].reverse().find((u) => u.stage === st);
              return (
                <li key={st} className="pl-5">
                  <span className={`absolute -left-[7px] flex h-3.5 w-3.5 rounded-full transition ${reached ? "bg-primary" : "bg-border"} ${current ? "ring-4 ring-primary/30 animate-pulse" : ""}`} />
                  <div className={`text-sm font-medium ${reached ? "text-foreground" : "text-muted-foreground"}`}>{LABEL[st]}</div>
                  {reached && stamp && (
                    <div className="text-[11px] text-muted-foreground mt-0.5">{new Date(stamp.ts).toLocaleString()}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
