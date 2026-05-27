import { useEffect, useRef, useState } from "react";
import { db, type ChatThread } from "@/lib/data-store";
import { supabase } from "@/integrations/supabase/client";

const STORAGE_THREAD_KEY = "active_chat_thread_id";

type Source = "bestdealsautos" | "safertrips" | "maersk" | "portal";

export function FloatingChat({ source }: { source: Source }) {
  const [open, setOpen] = useState(false);
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // restore active thread from cloud + subscribe to incoming agent replies
  useEffect(() => {
    const id = typeof window !== "undefined" ? localStorage.getItem(STORAGE_THREAD_KEY) : null;
    if (!id) return;

    let cancelled = false;
    const refresh = async () => {
      const t = await db.getThread(id);
      if (!cancelled) setThread(t);
    };
    refresh();

    const channel = supabase
      .channel(`chat-thread-${id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages", filter: `thread_id=eq.${id}` }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_threads", filter: `id=eq.${id}` }, refresh)
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [thread?.messages.length, open]);

  async function start() {
    if (!name.trim() || !email.trim() || !draft.trim()) return;
    const t = await db.startChat(source, name, email, draft);
    localStorage.setItem(STORAGE_THREAD_KEY, t.id);
    setThread(t);
    setDraft("");
  }
  async function send() {
    if (!thread || !draft.trim()) return;
    const text = draft;
    setDraft("");
    setThread({ ...thread, messages: [...thread.messages, { from: "user", text, ts: Date.now() }] });
    await db.appendChat(thread.id, { from: "user", text, ts: Date.now() });
  }

  const brandLabel =
    source === "bestdealsautos" ? "Nortax Global" :
    source === "safertrips" ? "NORTAX Travel" :
    source === "maersk" ? "NORTAX Logistics" : "NORTAX Support";

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open chat"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-amber-500 text-black shadow-xl shadow-amber-500/30 flex items-center justify-center hover:scale-105 transition"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-20 right-3 left-3 sm:left-auto sm:bottom-24 sm:right-5 z-50 sm:w-96 max-w-md rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden flex flex-col" style={{ height: "min(70vh, 560px)" }}>
          <header className="px-5 py-4 bg-gradient-to-br from-slate-800 to-slate-900 border-b border-slate-700">
            <div className="text-xs tracking-widest text-amber-400">{brandLabel.toUpperCase()}</div>
            <div className="text-sm mt-0.5">Live support · typically replies within minutes</div>
          </header>

          {!thread ? (
            <div className="p-5 flex-1 overflow-y-auto space-y-3">
              <p className="text-sm text-slate-300">Start a conversation with our team.</p>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400" />
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400" />
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="How can we help?" rows={3} className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400 resize-none" />
              <button onClick={start} className="w-full rounded-md bg-amber-500 text-black py-2 text-sm font-medium hover:bg-amber-400">Start chat</button>
            </div>
          ) : (
            <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
                {thread.messages.map((m, i) => (
                  <div key={i} className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                    m.from === "user" ? "ml-auto bg-amber-500 text-black" : "bg-slate-800 text-slate-100 border border-slate-700"
                  }`}>
                    {m.text}
                  </div>
                ))}
                {thread.messages.every((m) => m.from === "user") && (
                  <div className="text-center text-xs text-slate-500 pt-4">Our team has been notified.</div>
                )}
              </div>
              <div className="border-t border-slate-700 p-3 flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") send(); }}
                  placeholder="Type a message…"
                  className="flex-1 rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400"
                />
                <button onClick={send} className="rounded-md bg-amber-500 text-black px-4 text-sm font-medium hover:bg-amber-400">Send</button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
