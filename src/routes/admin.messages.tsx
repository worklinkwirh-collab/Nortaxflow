import { createFileRoute } from "@tanstack/react-router";
import { db, useDB } from "@/lib/data-store";

export const Route = createFileRoute("/admin/messages")({
  head: () => ({ meta: [{ title: "Messages — Admin" }] }),
  component: Messages,
});

function Messages() {
  const { messages, vehicles } = useDB();
  return (
    <div className="p-5 sm:p-8 lg:p-10">
      <h1 className="text-2xl sm:text-3xl font-light">Messages</h1>
      <p className="text-sm text-muted-foreground mt-1">Inquiries and contact submissions from all brand sites.</p>

      <div className="mt-6 sm:mt-8 space-y-3">
        {messages.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No messages yet. Submissions from contact forms and inquiries appear here.
          </div>
        )}
        {messages.map((m) => {
          const v = m.vehicleId ? vehicles.find((x) => x.id === m.vehicleId) : null;
          return (
            <div key={m.id} className={`rounded-xl border bg-card p-5 transition ${m.read ? "border-border" : "border-primary/40 shadow-sm"}`}>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="text-primary uppercase tracking-wider">{m.source}</span>
                  <span>· {m.kind}</span>
                  <span>· {m.name}</span>
                  <span className="hidden sm:inline">· {m.email}</span>
                </span>
                <span>{new Date(m.createdAt).toLocaleString()}</span>
              </div>
              {v && <div className="mt-2 text-xs text-primary">RE: {v.year} {v.brand} {v.model} — {v.stock}</div>}
              <p className="mt-3 text-sm whitespace-pre-wrap">{m.body}</p>
              {!m.read && (
                <button onClick={() => db.markMessageRead(m.id)} className="mt-3 text-xs text-primary hover:underline">
                  Mark as read
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
