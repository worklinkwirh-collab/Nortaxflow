import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { db } from "@/lib/data-store";

export const Route = createFileRoute("/_site/shipping")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/shipping" },
      { title: "Global Shipping & Auto Exports — Nortax Global" },
      { name: "description", content: "Door-to-door global shipping and vehicle exports. Residential or office pickup, parcels, freight, containers and cars delivered worldwide with live 📦 tracking." },
    ],
  }),
  component: Shipping,
});

const services = [
  { t: "Vehicle exports", d: "Roll-on/roll-off and container shipping for cars and SUVs to any port worldwide." },
  { t: "Ocean freight", d: "FCL, LCL and reefer container shipping across global trade lanes." },
  { t: "Air freight", d: "Time-critical priority cargo and charter solutions worldwide." },
  { t: "Inland transport", d: "Road, rail and barge connectivity from ports to inland destinations." },
  { t: "Customs & clearance", d: "Brokerage and trade compliance in 100+ markets." },
  { t: "Residential & office pickup", d: "Door-to-door collection from your home or business." },
];

function Shipping() {
  const [form, setForm] = useState({
    customerName: "", customerEmail: "",
    pickupType: "Residential",
    origin: "", destination: "",
    cargoType: "Vehicle",
    notes: "",
  });
  const [tracking, setTracking] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const ship = await db.addShipment({
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        origin: `${form.origin} (${form.pickupType})`,
        destination: form.destination,
      });
      if (form.cargoType || form.notes) {
        await db.addMessage({
          source: "bestdealsautos", kind: "inquiry",
          name: form.customerName, email: form.customerEmail,
          body: `Shipment ${ship.trackingNumber} — ${form.cargoType}${form.notes ? `\nNotes: ${form.notes}` : ""}`,
        });
      }
      setTracking(ship.trackingNumber);
    } catch (err) {
      setError((err as Error).message ?? "Could not submit shipment");
    } finally { setSubmitting(false); }
  }

  if (tracking) {
    return (
      <section className="mx-auto max-w-2xl px-5 sm:px-8 py-20 text-center">
        <div className="text-primary text-xs tracking-widest">SHIPMENT BOOKED</div>
        <h1 className="mt-3 text-3xl font-light">Pickup scheduled.</h1>
        <p className="mt-4 text-muted-foreground">Our logistics team will confirm the pickup window and quote shortly.</p>
        <div className="mt-6 inline-block rounded-md border border-primary/40 bg-card px-6 py-3 font-mono text-primary text-lg">{tracking}</div>
        <div className="mt-8 flex justify-center gap-3 flex-wrap">
          <Link to="/tracking" search={{ tn: tracking }} className="rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground">Track 📦 live</Link>
          <Link to="/" className="rounded-full border border-border px-6 py-3 text-sm">Back home</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="border-b border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16">
          <div className="text-primary text-xs tracking-widest">📦  GLOBAL SHIPPING & EXPORTS</div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-light max-w-3xl">Pick up at your door. Deliver anywhere in the world.</h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Integrated container logistics across ocean, air and inland — connected to vehicle exports, residential and office pickups, customs clearance and live 📦 tracking.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16">
        <h2 className="text-xl sm:text-2xl font-light">Services</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s.t} className="rounded-xl border border-border bg-card p-5">
              <div className="text-base font-medium text-primary">{s.t}</div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 sm:px-8 pb-16">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-2xl font-light">Book a pickup</h2>
          <p className="mt-1 text-sm text-muted-foreground">Tell us where to collect from and where it's going.</p>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full name"><input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="input" /></Field>
              <Field label="Email"><input required type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="input" /></Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Pickup type">
                <select value={form.pickupType} onChange={(e) => setForm({ ...form, pickupType: e.target.value })} className="input">
                  <option>Residential</option><option>Office / Business</option><option>Warehouse / Port</option>
                </select>
              </Field>
              <Field label="Cargo type">
                <select value={form.cargoType} onChange={(e) => setForm({ ...form, cargoType: e.target.value })} className="input">
                  <option>Vehicle</option><option>Parcel</option><option>Pallet / freight</option><option>Container (FCL)</option><option>Cold chain</option>
                </select>
              </Field>
            </div>
            <Field label="Pickup address or city">
              <input required value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} className="input" placeholder="Street, city, country" />
            </Field>
            <Field label="Delivery address or city">
              <input required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="input" placeholder="Street, city, country" />
            </Field>
            <Field label="Notes (dimensions, weight, vehicle VIN, special handling)">
              <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" />
            </Field>
            {error && <div className="text-sm text-red-400">{error}</div>}
            <button disabled={submitting} className="mt-2 rounded-full bg-primary py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
              {submitting ? "Submitting…" : "Schedule pickup"}
            </button>
          </form>
        </div>
      </section>
    </>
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
