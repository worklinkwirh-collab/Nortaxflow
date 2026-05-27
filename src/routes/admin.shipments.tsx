// Maersk-style shipping engine — internal admin UI powering SaferTrips publicly.
import { createFileRoute } from "@tanstack/react-router";
import { db, useDB, type ShipmentStage } from "@/lib/data-store";

export const Route = createFileRoute("/admin/shipments")({
  head: () => ({ meta: [{ title: "Shipments — Admin" }] }),
  component: Shipments,
});

const STAGES: ShipmentStage[] = ["requested", "approved", "processing", "in_transit", "customs", "delivered", "rejected"];
const STAGE_LABEL: Record<ShipmentStage, string> = {
  requested: "Requested", approved: "Approved", processing: "Processing",
  in_transit: "In transit", customs: "Customs", delivered: "Delivered", rejected: "Rejected",
};

function Shipments() {
  const { shipments, vehicles } = useDB();
  return (
    <div className="p-5 sm:p-8 lg:p-10">
      <div className="flex items-baseline gap-3 flex-wrap">
        <h1 className="text-2xl sm:text-3xl font-light">Shipping Engine</h1>
        <span className="text-[10px] sm:text-xs tracking-[0.3em] text-primary border border-primary/30 rounded px-2 py-0.5">MAERSK CORE</span>
      </div>
      <p className="text-sm text-muted-foreground mt-1">Internal shipment infrastructure powering SaferTrips Reservations.</p>

      <div className="mt-6 sm:mt-8 space-y-4">
        {shipments.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground text-sm">
            No shipment requests yet. Submit one from BestDeals Autos → Arrange Shipping.
          </div>
        )}
        {shipments.map((s) => {
          const v = vehicles.find((x) => x.id === s.vehicleId);
          return (
            <div key={s.id} className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                <Field label="Tracking"><span className="font-mono text-primary">{s.trackingNumber}</span></Field>
                <Field label="Customer">{s.customerName}<div className="text-xs text-muted-foreground truncate">{s.customerEmail}</div></Field>
                <Field label="Route">{s.origin} → {s.destination}</Field>
                <Field label="Vehicle">{v ? `${v.year} ${v.brand} ${v.model}` : "—"}{v && <div className="text-xs text-muted-foreground">{v.stock}</div>}</Field>
              </div>

              {/* timeline visual */}
              <div className="mt-6 hidden sm:block">
                <Timeline stage={s.stage} />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {STAGES.map((st) => (
                  <button
                    key={st}
                    onClick={() => db.updateShipmentStage(s.id, st)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition ${
                      s.stage === st
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary"
                    }`}
                  >
                    {STAGE_LABEL[st]}
                  </button>
                ))}
              </div>

              <details className="mt-4">
                <summary className="text-xs text-muted-foreground cursor-pointer">History ({s.updates.length})</summary>
                <ul className="mt-2 text-xs space-y-1">
                  {[...s.updates].reverse().map((u, i) => (
                    <li key={i} className="flex justify-between border-b border-border py-1">
                      <span>{STAGE_LABEL[u.stage]}</span>
                      <span className="text-muted-foreground">{new Date(u.ts).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] text-muted-foreground tracking-wider uppercase">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function Timeline({ stage }: { stage: ShipmentStage }) {
  if (stage === "rejected") {
    return <div className="text-xs text-red-400">Shipment rejected.</div>;
  }
  const flow: ShipmentStage[] = ["requested", "approved", "processing", "in_transit", "customs", "delivered"];
  const idx = flow.indexOf(stage);
  return (
    <div className="relative">
      <div className="absolute top-3 left-0 right-0 h-0.5 bg-border" />
      <div className="absolute top-3 left-0 h-0.5 bg-primary transition-all duration-500" style={{ width: `${idx >= 0 ? (idx / (flow.length - 1)) * 100 : 0}%` }} />
      <div className="relative flex justify-between">
        {flow.map((st, i) => {
          const reached = idx >= i;
          const current = idx === i;
          return (
            <div key={st} className="flex flex-col items-center" style={{ width: `${100 / flow.length}%` }}>
              <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] transition ${
                reached ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground"
              } ${current ? "ring-2 ring-primary/40 ring-offset-2 ring-offset-card animate-pulse" : ""}`}>
                {i + 1}
              </div>
              <div className={`mt-2 text-[10px] uppercase tracking-wider text-center ${reached ? "text-foreground" : "text-muted-foreground"}`}>
                {STAGE_LABEL[st]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
