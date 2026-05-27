import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { db } from "@/lib/data-store";

export const Route = createFileRoute("/_site/flights")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/flights" },
      { title: "Flight Bookings — Nortax Global" },
      { name: "description", content: "Reserve flights worldwide through NORTAX. Choose origin, destination, dates, passengers and cabin class — our team confirms availability and pricing." },
    ],
  }),
  component: Flights,
});

function Flights() {
  const [form, setForm] = useState({
    name: "", email: "",
    origin: "", destination: "",
    departDate: "", returnDate: "",
    pax: 1, cabin: "Economy",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const body = [
        `Flight reservation request`,
        `From: ${form.origin}  →  To: ${form.destination}`,
        `Depart: ${form.departDate}${form.returnDate ? `  ·  Return: ${form.returnDate}` : "  ·  One-way"}`,
        `Passengers: ${form.pax}  ·  Cabin: ${form.cabin}`,
        form.notes ? `Notes: ${form.notes}` : "",
      ].filter(Boolean).join("\n");
      await db.addMessage({ source: "bestdealsautos", kind: "lead", name: form.name, email: form.email, body });
      setSubmitted(true);
    } catch (err) {
      setError((err as Error).message ?? "Could not submit reservation");
    } finally { setSubmitting(false); }
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-2xl px-5 sm:px-8 py-20 text-center">
        <div className="text-primary text-xs tracking-widest">RESERVATION RECEIVED</div>
        <h1 className="mt-3 text-3xl font-light">Your flight request is in.</h1>
        <p className="mt-4 text-muted-foreground">A NORTAX agent will confirm availability, fare and itinerary within a few hours.</p>
        <div className="mt-8 flex justify-center gap-3 flex-wrap">
          <Link to="/" className="rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground">Back home</Link>
          <Link to="/hotels" className="rounded-full border border-border px-6 py-3 text-sm">Add a hotel →</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-widest">✈️  FLIGHTS</div>
      <h1 className="mt-2 text-3xl sm:text-4xl font-light">Reserve a flight, anywhere.</h1>
      <p className="mt-2 text-sm text-muted-foreground">Tell us where you're going. We'll handle availability, fare, seat selection and itinerary.</p>

      <form onSubmit={submit} className="mt-8 grid gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="From (city or IATA)"><input required placeholder="e.g. Lagos or LOS" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} className="input" /></Field>
          <Field label="To (city or IATA)"><input required placeholder="e.g. London or LHR" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Depart"><input required type="date" value={form.departDate} onChange={(e) => setForm({ ...form, departDate: e.target.value })} className="input" /></Field>
          <Field label="Return (optional)"><input type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Passengers">
            <input required type="number" min={1} max={9} value={form.pax} onChange={(e) => setForm({ ...form, pax: Number(e.target.value) })} className="input" />
          </Field>
          <Field label="Cabin">
            <select value={form.cabin} onChange={(e) => setForm({ ...form, cabin: e.target.value })} className="input">
              <option>Economy</option><option>Premium economy</option><option>Business</option><option>First</option>
            </select>
          </Field>
        </div>
        <Field label="Special requests (optional)">
          <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" placeholder="Meal preferences, special assistance, preferred airlines…" />
        </Field>
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button disabled={submitting} className="mt-2 rounded-full bg-primary py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {submitting ? "Submitting…" : "Request reservation"}
        </button>
        <p className="text-xs text-muted-foreground text-center">Already booked? <Link to="/flight-tracking" className="text-primary">Track a flight live ✈️</Link></p>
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
