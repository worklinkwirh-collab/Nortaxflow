import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { db } from "@/lib/data-store";
import { BUSINESS } from "@/lib/business-info";
import { analytics } from "@/lib/analytics";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact Nortax Global — U.S. Dealership & Global Export Desk" },
      { name: "description", content: "Speak with a NORTAX specialist. Sales, exports, shipping and travel — four offices, one team. Replies within minutes during business hours." },
      { property: "og:url", content: "https://nortaxflow.com/contact" },
      { property: "og:title", content: "Contact Nortax Global" },
      { property: "og:description", content: "Four offices · 150+ countries · 24/7 logistics desk." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", body: "" });

  return (
    <>
      <section className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16">
        <div className="text-primary text-xs tracking-[0.4em]">CONTACT</div>
        <h1 className="mt-2 font-serif-brand text-3xl sm:text-5xl font-semibold">Talk to a specialist</h1>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-2xl">
          Cars · Exports · Shipping · Travel — one team, one inbox. Average response time under 15 minutes during business hours.
        </p>

        {/* Quick contact strip */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3 text-sm">
          <a href={`tel:${BUSINESS.supportPhone.replace(/\s/g, "")}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary transition">
            <div className="text-[10px] tracking-[0.3em] text-primary uppercase">24/7 Support</div>
            <div className="mt-1 font-medium">{BUSINESS.supportPhone}</div>
          </a>
          <a href={`mailto:${BUSINESS.emails.sales}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary transition">
            <div className="text-[10px] tracking-[0.3em] text-primary uppercase">Sales</div>
            <div className="mt-1 font-medium text-xs sm:text-sm break-all">{BUSINESS.emails.sales}</div>
          </a>
          <a href={`mailto:${BUSINESS.emails.exports}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary transition">
            <div className="text-[10px] tracking-[0.3em] text-primary uppercase">Exports</div>
            <div className="mt-1 font-medium text-xs sm:text-sm break-all">{BUSINESS.emails.exports}</div>
          </a>
        </div>

        {/* Form */}
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-medium">Send us a message</h2>
          <p className="mt-1 text-xs text-muted-foreground">A NORTAX specialist replies within minutes.</p>
          {sent ? (
            <div className="mt-6 rounded-md border border-primary/40 bg-primary/5 p-5 text-sm text-primary">
              Message received. A NORTAX specialist will be in touch shortly.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                db.addMessage({ source: "bestdealsautos", kind: "contact", ...form });
                analytics.contactSubmit("nortaxflow");
                setSent(true);
              }}
              className="mt-6 grid gap-4"
            >
              <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="lx-input" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="lx-input" />
              <textarea required placeholder="How can we help? (vehicle, destination country, timeline…)" rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="lx-input" />
              <button className="rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition shadow-[0_10px_30px_-10px_oklch(0.82_0.14_80/0.5)]">
                Send message →
              </button>
              <style>{`.lx-input{background:var(--input);border:1px solid var(--border);color:var(--foreground);border-radius:10px;padding:12px 14px;width:100%;outline:none;font-size:14px;transition:border-color .2s}.lx-input:focus{border-color:var(--primary)}`}</style>
            </form>
          )}
        </div>
      </section>

      {/* Offices grid */}
      <section className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
          <div className="text-[10px] tracking-[0.4em] text-primary">OFFICES</div>
          <h2 className="mt-2 font-serif-brand text-2xl sm:text-3xl font-semibold">Visit us in person</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4 text-sm">
            {BUSINESS.offices.map((o) => (
              <div key={o.city} className="rounded-xl border border-border bg-card p-5 hover:border-primary transition">
                <div className="text-[10px] tracking-[0.3em] text-primary uppercase">{o.role}</div>
                <div className="mt-2 font-medium">{o.city}</div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{o.address}</p>
                <div className="mt-3 text-xs space-y-0.5">
                  <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="text-primary hover:underline block">{o.phone}</a>
                  <a href={`mailto:${o.email}`} className="text-primary hover:underline block">{o.email}</a>
                  <div className="text-muted-foreground pt-1">{o.hours}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
