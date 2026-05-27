import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { logout, signInWithPassword, signUpWithPassword, useAuth } from "@/lib/auth-store";
import { useDB } from "@/lib/data-store";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/vehicles", label: "Vehicles" },
  { to: "/admin/shipments", label: "Shipments" },
  { to: "/admin/chats", label: "Live Chats" },
  { to: "/admin/messages", label: "Messages" },
];

function AdminLayout() {
  const auth = useAuth();
  if (auth.loading) {
    return (
      <div data-brand="admin" className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }
  if (!auth.authed) return <LoginGate />;
  if (!auth.isStaff) return <NotStaff email={auth.email} />;
  return <AdminFrame />;
}

function AdminFrame() {
  const loc = useLocation();
  const { chats, messages } = useDB();
  const [open, setOpen] = useState(false);

  const unreadChats = chats.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0);
  const unreadMessages = messages.filter((m) => !m.read).length;

  function badgeFor(to: string) {
    if (to === "/admin/chats" && unreadChats) return unreadChats;
    if (to === "/admin/messages" && unreadMessages) return unreadMessages;
    return 0;
  }

  return (
    <div data-brand="admin" className="min-h-screen bg-background text-foreground lg:flex">
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/80 backdrop-blur px-4 py-3">
        <button onClick={() => setOpen(true)} aria-label="Menu" className="p-2 -ml-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <Link to="/admin" className="text-sm font-semibold">Platform <span className="text-primary">Admin</span></Link>
        <button onClick={() => logout()} className="text-xs text-muted-foreground hover:text-primary">Sign out</button>
      </header>

      <Sidebar nav={nav} loc={loc} badgeFor={badgeFor} className="hidden lg:flex" />

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <Sidebar nav={nav} loc={loc} badgeFor={badgeFor} className="relative flex w-72 max-w-[80%] shadow-2xl" onNavigate={() => setOpen(false)} />
        </div>
      )}

      <main className="flex-1 min-w-0 overflow-x-hidden"><Outlet /></main>
    </div>
  );
}

function Sidebar({
  nav, loc, badgeFor, className = "", onNavigate,
}: {
  nav: { to: string; label: string }[];
  loc: { pathname: string };
  badgeFor: (to: string) => number;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <aside className={`${className} w-64 border-r border-border bg-card/60 p-6 flex-col`}>
      <Link to="/admin" onClick={onNavigate} className="text-lg font-semibold tracking-wide">
        Platform <span className="text-primary">Admin</span>
      </Link>
      <nav className="mt-10 flex-1 flex flex-col gap-1 text-sm">
        {nav.map((n) => {
          const active = loc.pathname === n.to;
          const badge = badgeFor(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              onClick={onNavigate}
              className={`flex items-center justify-between rounded-md px-3 py-2 transition ${active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary"}`}
            >
              <span>{n.label}</span>
              {badge > 0 && (
                <span className="rounded-full bg-primary text-primary-foreground text-[10px] font-medium px-2 py-0.5 min-w-5 text-center">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border pt-4 text-xs space-y-2">
        <Link to="/" onClick={onNavigate} className="block text-muted-foreground hover:text-primary">← Portal</Link>
        <button onClick={() => logout()} className="block text-muted-foreground hover:text-primary">Sign out</button>
      </div>
    </aside>
  );
}

function LoginGate() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setInfo(""); setBusy(true);
    try {
      if (mode === "signin") {
        const msg = await signInWithPassword(email, password);
        if (msg) setErr(msg);
      } else {
        const msg = await signUpWithPassword(email, password);
        if (msg) setErr(msg);
        else setInfo("Account created. Check your inbox to confirm your email, then sign in.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-brand="admin" className="min-h-screen bg-background text-foreground flex items-center justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-border bg-card p-7 sm:p-8">
        <div className="text-xs tracking-[0.3em] text-primary">PLATFORM ADMIN</div>
        <h1 className="mt-2 text-2xl font-light">{mode === "signin" ? "Sign in" : "Create account"}</h1>
        <div className="mt-6 space-y-3">
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-border bg-input px-4 py-2 outline-none focus:border-primary" />
          <input required type="password" minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-border bg-input px-4 py-2 outline-none focus:border-primary" />
          {err && <div className="text-xs text-red-400">{err}</div>}
          {info && <div className="text-xs text-primary">{info}</div>}
          <button disabled={busy} className="w-full rounded-md bg-primary py-2 text-primary-foreground font-medium disabled:opacity-50">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </div>
        <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setErr(""); setInfo(""); }} className="mt-4 text-xs text-muted-foreground hover:text-primary">
          {mode === "signin" ? "Need an account? Sign up" : "Already registered? Sign in"}
        </button>
        <p className="mt-6 text-[11px] text-muted-foreground leading-relaxed">
          The first account created automatically becomes an administrator. Additional staff must be promoted by an existing admin.
        </p>
      </form>
    </div>
  );
}

function NotStaff({ email }: { email: string | null }) {
  return (
    <div data-brand="admin" className="min-h-screen bg-background text-foreground flex items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-7 text-center">
        <div className="text-xs tracking-[0.3em] text-primary">ACCESS DENIED</div>
        <h1 className="mt-2 text-2xl font-light">Not authorized</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Signed in as <span className="text-foreground">{email}</span>, but this account does not have admin or agent access.
        </p>
        <button onClick={() => logout()} className="mt-6 w-full rounded-md bg-primary py-2 text-primary-foreground font-medium">Sign out</button>
        <Link to="/" className="mt-3 block text-xs text-muted-foreground hover:text-primary">← Back to portal</Link>
      </div>
    </div>
  );
}
