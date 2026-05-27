import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { db } from "@/lib/data-store";

export const Route = createFileRoute("/_site/request-vehicle")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/request-vehicle" },
      { title: "Request a Vehicle — Nortax Global" },
      { name: "description", content: "Can't find your dream car? Tell us what you want — our global sourcing network finds it and ships it to you." },
    ],
  }),
  component: RequestVehicle,
});

function RequestVehicle() {
  const [form, setForm] = useState({
    name: "", email: "",
    make: "", model: "", yearFrom: "", yearTo: "",
    budget: "", color: "", country: "",
    notes: "",
  });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const body = [
        `Vehicle sourcing request`,
        `Make: ${form.make}  ·  Model: ${form.model}`,
        `Year: ${form.yearFrom || "—"}${form.yearTo ? ` – ${form.yearTo}` : ""}`,
        `Budget: ${form.budget || "open"}  ·  Preferred color: ${form.color || "any"}`,
        `Deliver to: ${form.country || "—"}`,
        form.notes ? `Notes: ${form.notes}` : "",
      ].filter(Boolean).join("\n");
      await db.addMessage({ source: "bestdealsautos", kind: "lead", name: form.name, email: form.email, body });
      setSent(true);
    } catch (err) {
      setError((err as Error).message ?? "Could not submit request");
    } finally { setSubmitting(false); }
  }

  if (sent) {
    return (
      <section className="mx-auto max-w-2xl px-5 sm:px-8 py-20 text-center">
        <div className="text-primary text-xs tracking-widest">REQUEST RECEIVED</div>
        <h1 className="mt-3 text-3xl font-light">We're on it.</h1>
        <p className="mt-4 text-muted-foreground">A NORTAX sourcing specialist will reach out within 24 hours with vehicle options and export pricing.</p>
        <div className="mt-8 flex justify-center gap-3 flex-wrap">
          <Link to="/inventory" className="rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground">Browse current inventory</Link>
          <Link to="/" className="rounded-full border border-border px-6 py-3 text-sm">Back home</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-widest">🔎 SOURCING SERVICE</div>
      <h1 className="mt-2 text-3xl sm:text-4xl font-light">Request your dream vehicle.</h1>
      <p className="mt-2 text-sm text-muted-foreground">Tell us what you want. We'll source it from our global network and arrange export to your country.</p>

      <form onSubmit={submit} className="mt-8 grid gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Make"><input required placeholder="e.g. Toyota, BMW, Lexus" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="input" /></Field>
          <Field label="Model"><input required placeholder="e.g. Land Cruiser, X7" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input" /></Field>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Field label="Year from"><input type="number" min={1980} max={2030} value={form.yearFrom} onChange={(e) => setForm({ ...form, yearFrom: e.target.value })} className="input" /></Field>
          <Field label="Year to"><input type="number" min={1980} max={2030} value={form.yearTo} onChange={(e) => setForm({ ...form, yearTo: e.target.value })} className="input" /></Field>
          <Field label="Budget (USD)"><input placeholder="e.g. 45,000" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input" /></Field>
          <Field label="Color"><input placeholder="any" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input" /></Field>
        </div>
        <Field label="Deliver to (country)">
          <input required placeholder="e.g. Nigeria, UAE, Kenya" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="input" />
        </Field>
        <Field label="Notes (optional)">
          <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" placeholder="Mileage limits, interior, options, urgency…" />
        </Field>
        {error && <div className="text-sm text-red-400">{error}</div>}
        <button disabled={submitting} className="mt-2 rounded-full bg-primary py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {submitting ? "Submitting…" : "Submit sourcing request"}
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
