import { createFileRoute, Link } from "@tanstack/react-router";
import { useDB } from "@/lib/data-store";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Overview" }] }),
  component: Overview,
});

const STAGE_LABEL: Record<string, string> = {
  requested: "Requested", approved: "Approved", processing: "Processing",
  in_transit: "In transit", customs: "Customs", delivered: "Delivered", rejected: "Rejected",
};

function Overview() {
  const { vehicles, shipments, messages, chats } = useDB();
  const unreadMessages = messages.filter((m) => !m.read).length;
  const unreadChats = chats.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0);
  const activeShipments = shipments.filter((s) => s.stage !== "delivered" && s.stage !== "rejected").length;

  const stats = [
    { label: "Vehicles in stock", value: vehicles.length, to: "/admin/vehicles", hint: "Across all U.S. showrooms" },
    { label: "Active shipments", value: activeShipments, to: "/admin/shipments", hint: `${shipments.length} total · ${shipments.filter((s) => s.stage === "requested").length} pending` },
    { label: "Unread chats", value: unreadChats, to: "/admin/chats", hint: `${chats.length} conversations` },
    { label: "Unread messages", value: unreadMessages, to: "/admin/messages", hint: `${messages.length} total inquiries` },
  ];

  const recentShipments = shipments.slice(0, 5);
  const recentMessages = messages.slice(0, 5);

  // stage distribution
  const stageCounts: Record<string, number> = {};
  shipments.forEach((s) => { stageCounts[s.stage] = (stageCounts[s.stage] ?? 0) + 1; });
  const maxStage = Math.max(1, ...Object.values(stageCounts));

  return (
    <div className="p-5 sm:p-8 lg:p-10">
      <h1 className="text-2xl sm:text-3xl font-light">Overview</h1>
      <p className="text-muted-foreground text-sm mt-1">Unified dashboard for Nortax Global — cars, exports, shipping & travel.</p>

      <div className="mt-6 sm:mt-8 grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="rounded-xl border border-border bg-card p-4 sm:p-5 hover:border-primary transition">
            <div className="text-[10px] sm:text-xs text-muted-foreground tracking-wider uppercase">{s.label}</div>
            <div className="mt-2 sm:mt-3 text-3xl sm:text-4xl font-light text-primary">{s.value}</div>
            <div className="mt-1 text-[11px] text-muted-foreground line-clamp-1">{s.hint}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* shipment pipeline */}
        <section className="lg:col-span-2 rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Shipment pipeline</h2>
            <Link to="/admin/shipments" className="text-xs text-primary hover:underline">Open engine →</Link>
          </div>
          {shipments.length === 0 ? (
            <EmptyState label="No shipments yet. Bookings from BestDeals Autos appear here." />
          ) : (
            <div className="mt-5 space-y-3">
              {Object.keys(STAGE_LABEL).map((stage) => {
                const c = stageCounts[stage] ?? 0;
                return (
                  <div key={stage} className="grid grid-cols-[110px_1fr_30px] sm:grid-cols-[140px_1fr_40px] items-center gap-3">
                    <span className="text-xs text-muted-foreground">{STAGE_LABEL[stage]}</span>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${(c / maxStage) * 100}%` }} />
                    </div>
                    <span className="text-xs text-right tabular-nums">{c}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Latest messages</h2>
            <Link to="/admin/messages" className="text-xs text-primary hover:underline">All →</Link>
          </div>
          {recentMessages.length === 0 ? (
            <EmptyState label="No inquiries yet." />
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {recentMessages.map((m) => (
                <li key={m.id} className="border-b border-border pb-3 last:border-0">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span className="uppercase tracking-wider text-primary/80">{m.source === "bestdealsautos" ? "NORTAX" : m.source === "safertrips" ? "ST" : "MSK"}</span>
                    <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-1 font-medium truncate">{m.name}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{m.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Recent shipments</h2>
          <Link to="/admin/shipments" className="text-xs text-primary hover:underline">View all →</Link>
        </div>
        {recentShipments.length === 0 ? (
          <EmptyState label="No shipments yet." />
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr><th className="py-2 pr-3">Tracking</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Route</th><th className="py-2">Stage</th></tr>
              </thead>
              <tbody>
                {recentShipments.map((s) => (
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-2.5 pr-3 font-mono text-xs text-primary">{s.trackingNumber}</td>
                    <td className="py-2.5 pr-3">{s.customerName}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground text-xs">{s.origin} → {s.destination}</td>
                    <td className="py-2.5"><span className="rounded-full bg-primary/10 text-primary text-[10px] px-2 py-0.5 uppercase tracking-wider">{STAGE_LABEL[s.stage]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="mt-6 rounded-lg border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
      {label}
    </div>
  );
}
