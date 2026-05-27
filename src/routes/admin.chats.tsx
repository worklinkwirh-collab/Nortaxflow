import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { db, useDB, type ChatThread } from "@/lib/data-store";

export const Route = createFileRoute("/admin/chats")({
  head: () => ({ meta: [{ title: "Live Chats — Admin" }] }),
  component: Chats,
});

function Chats() {
  const { chats } = useDB();
  const [activeId, setActiveId] = useState<string | null>(chats[0]?.id ?? null);
  const active = chats.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    if (!activeId && chats[0]) setActiveId(chats[0].id);
  }, [chats, activeId]);

  return (
    <div className="p-5 sm:p-8 lg:p-10">
      <h1 className="text-2xl sm:text-3xl font-light">Live Chats</h1>
      <p className="text-sm text-muted-foreground mt-1">Inbound conversations from Nortax Global and any legacy brand surfaces.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr] min-h-[500px]">
        <aside className="rounded-xl border border-border bg-card overflow-hidden">
          {chats.length === 0 && (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No active chats. The floating chat widget on each brand site routes here.
            </div>
          )}
          <ul className="divide-y divide-border max-h-[60vh] lg:max-h-[70vh] overflow-y-auto">
            {chats.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => { setActiveId(c.id); db.markChatRead(c.id); }}
                  className={`w-full text-left p-4 hover:bg-secondary transition ${activeId === c.id ? "bg-secondary" : ""}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{c.name}</div>
                      <div className="text-[10px] uppercase tracking-wider text-primary/80">{c.source}</div>
                    </div>
                    {c.unread > 0 && (
                      <span className="rounded-full bg-primary text-primary-foreground text-[10px] font-medium px-2 py-0.5 shrink-0">{c.unread}</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                    {c.messages[c.messages.length - 1]?.text}
                  </p>
                  <div className="mt-1 text-[10px] text-muted-foreground">{new Date(c.updatedAt).toLocaleString()}</div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="rounded-xl border border-border bg-card flex flex-col min-h-[500px]">
          {active ? <Conversation thread={active} /> : (
            <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground p-8 text-center">
              Select a conversation to reply.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Conversation({ thread }: { thread: ChatThread }) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [thread.messages.length]);

  function send() {
    if (!draft.trim()) return;
    db.appendChat(thread.id, { from: "agent", text: draft.trim(), ts: Date.now() });
    setDraft("");
  }

  return (
    <>
      <header className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="font-medium">{thread.name}</div>
          <div className="text-xs text-muted-foreground">{thread.email}</div>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-primary border border-primary/30 rounded-full px-2 py-0.5">{thread.source}</span>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 max-h-[55vh]">
        {thread.messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] sm:max-w-[70%] rounded-lg px-3 py-2 text-sm ${
            m.from === "agent" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary text-foreground"
          }`}>
            <div>{m.text}</div>
            <div className={`mt-1 text-[10px] opacity-70 ${m.from === "agent" ? "text-right" : ""}`}>
              {new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }}
          placeholder="Reply as agent…"
          className="flex-1 rounded-md bg-input border border-border px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <button onClick={send} className="rounded-md bg-primary text-primary-foreground px-4 text-sm font-medium">Send</button>
      </div>
    </>
  );
}
