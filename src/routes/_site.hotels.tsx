import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { db } from "@/lib/data-store";

export const Route = createFileRoute("/_site/hotels")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/hotels" },
      { title: "Hotels & Holidays — Nortax Global" },
      { name: "description", content: "Book hotels and holiday packages anywhere in the world through NORTAX. Curated stays that match your dates, party size, and style." },
    ],
  }),
  component: Hotels,
});

function Hotels() {
  const [form, setForm] = useState({
    name: "", email: "",
    destination: "", checkIn: "", checkOut: "",
    guests: 2, rooms: 1, packageType: "Hotel only",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const body = [
        `Hotel & holiday request`,
        `Destination: ${form.destination}`,
        `Check-in: ${form.checkIn}  ·  Check-out: ${form.checkOut}`,
        `Guests: ${form.guests}  ·  Rooms: ${form.rooms}`,
        `Package: ${form.packageType}`,
        form.notes ? `Notes: ${form.notes}` : "",
      ].filter(Boolean).join("\n");
      await db.addMessage({ source: "bestdealsautos", kind: "lead", name: form.name, email: form.email, body });
      setDone(true);
    } catch (err) {
      setError((err as Error).message ?? "Could not submit reservation");
    } finally { setSubmitting(false); }
  }

  if (done) {
    return (
      <section className="mx-auto max-w-2xl px-5 sm:px-8 py-20 text-center">
        <div className="text-primary text-xs tracking-widest">REQUEST RECEIVED</div>
        <h1 className="mt-3 text-3xl font-light">We're curating your stay.</h1>
        <p className="mt-4 text-muted-foreground">A NORTAX agent will reply with hand-picked options for your dates and budget.</p>
        <Link to="/" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground">Back home</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-widest">🏨  HOTELS & HOLIDAYS</div>
      <h1 className="mt-2 text-3xl sm:text-4xl font-light">Stay anywhere in the world.</h1>
      <p className="mt-2 text-sm text-muted-foreground">Tell us where and when. We'll send back curated hotel and holiday options that fit.</p>

      <form onSubmit={submit} className="mt-8 grid gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></Field>
        </div>
        <Field label="Destination (city or region)">
          <input required placeholder="e.g. Paris, Bali, Cape Town" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="input" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Check-in"><input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} className="input" /></Field>
          <Field label="Check-out"><input required type="date" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Guests">
            <input required type="number" min={1} max={20} value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })} className="input" />
          </Field>
          <Field label="Rooms">
            <input required type="number" min={1} max={10} value={form.rooms} onChange={(e) => setForm({ ...form, rooms: Number(e.target.value) })} className="input" />
          </Field>
          <Field label="Package">
            <select value={form.packageType} onChange={(e) => setForm({ ...form, packageType: e.target.value })} className="input">
              <option>Hotel only</option>
              <option>Hotel + flight</option>
              <option>Full holiday package</option>
              <option>Honeymoon / luxury</option>
            </select>
          </Field>
        </div>
        <Field label="Preferences (optional)">
          <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" placeholder="Star rating, beachfront, family-friendly, accessibility…" />
        </Field>
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button disabled={submitting} className="mt-2 rounded-full bg-primary py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {submitting ? "Submitting…" : "Request hotel & holiday options"}
        </button>
      </form>
      <style>{`.input{background:var(--input);border:1px solid var(--border);color:var(--foreground);border-radius:8px;padding:10px 14px;width:100%;outline:none}.input:focus{border-color:var(--ring)}`}</style>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
