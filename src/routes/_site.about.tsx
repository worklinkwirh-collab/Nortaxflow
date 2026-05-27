import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/business-info";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About Nortax Global — Licensed U.S. Dealer & Global Auto Exporter" },
      { name: "description", content: "Licensed California dealer and C-TPAT certified international auto exporter. 150+ countries, insured door-to-door shipping, 10+ years moving cars across borders." },
      { property: "og:url", content: "https://nortaxflow.com/about" },
      { property: "og:title", content: "About Nortax Global" },
      { property: "og:description", content: "Licensed U.S. dealership and certified international auto exporter serving 150+ countries." },
      { property: "og:type", content: "website" },
    ],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "AutoDealer",
        name: BUSINESS.legalName,
        alternateName: BUSINESS.brand,
        description: BUSINESS.description,
        foundingDate: String(BUSINESS.foundedYear),
        telephone: BUSINESS.supportPhone,
        email: BUSINESS.emails.sales,
        address: BUSINESS.offices.map((o) => ({
          "@type": "PostalAddress",
          streetAddress: o.address,
          addressLocality: o.city,
        })),
        areaServed: "Worldwide",
      }),
    }],
  }),
  component: About,
});

const pillars = [
  { t: "Cars & Exports", d: "Curated luxury, performance, hybrid and EV inventory — every VIN inspected, titled and documented before listing." },
  { t: "Global Logistics", d: "RoRo, container and air freight via tier-1 carriers. Door-to-door pickup, customs clearance, and live tracking on one dashboard." },
  { t: "Concierge Travel", d: "Flights, hotels and inspection trips for clients moving between continents — booked by the same team handling your car." },
];

function About() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-primary text-xs tracking-[0.4em]">EST · {BUSINESS.foundedYear}</div>
        <h1 className="mt-3 font-serif-brand text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.05]">
          A licensed U.S. dealership built for buyers <span className="italic text-primary">anywhere on earth</span>.
        </h1>
        <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
          {BUSINESS.description}
        </p>
      </section>

      {/* Mission */}
      <section className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 py-16">
          <div className="text-[10px] tracking-[0.4em] text-primary">OUR MISSION</div>
          <p className="mt-4 font-cormorant text-2xl sm:text-3xl italic text-foreground/90 leading-tight">
            "{BUSINESS.mission}"
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 grid gap-6 md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.t} className="rounded-2xl border border-border bg-card p-6 hover:border-primary transition">
              <div className="text-primary text-xs tracking-[0.3em]">↳ {p.t.toUpperCase()}</div>
              <h3 className="mt-3 text-lg font-medium">{p.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust stats */}
      <section className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { v: `${new Date().getFullYear() - BUSINESS.foundedYear}+`, l: "Years exporting" },
            { v: `${BUSINESS.countriesServed}+`, l: "Countries served" },
            { v: "12,400+", l: "Vehicles delivered" },
            { v: "4.9 / 5", l: "Customer rating" },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-display text-3xl sm:text-4xl font-semibold text-primary">{s.v}</div>
              <div className="mt-1 text-[10px] sm:text-xs tracking-[0.2em] text-muted-foreground uppercase">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Licenses & certifications */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 grid gap-10 md:grid-cols-2">
          <div>
            <div className="text-[10px] tracking-[0.4em] text-primary">LICENSES & REGISTRATIONS</div>
            <h2 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Fully credentialed in the U.S.</h2>
            <ul className="mt-6 space-y-3 text-sm">
              {BUSINESS.licenses.map((l) => (
                <li key={l.number} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                  <span className="text-primary">✓</span>
                  <div>
                    <div className="font-medium">{l.label}</div>
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">{l.number}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[10px] tracking-[0.4em] text-primary">CERTIFICATIONS</div>
            <h2 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Audited, accredited, trusted</h2>
            <ul className="mt-6 space-y-3 text-sm">
              {BUSINESS.certifications.map((c) => (
                <li key={c} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                  <span className="text-primary">★</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 text-[10px] tracking-[0.4em] text-primary">PARTNERS</div>
            <h3 className="mt-2 text-sm font-medium">Shipping</h3>
            <p className="mt-1 text-xs text-muted-foreground">{BUSINESS.shippingPartners.join(" · ")}</p>
            <h3 className="mt-4 text-sm font-medium">Financing</h3>
            <p className="mt-1 text-xs text-muted-foreground">{BUSINESS.financingPartners.join(" · ")}</p>
          </div>
        </div>
      </section>

      {/* Offices */}
      <section className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
          <div className="text-[10px] tracking-[0.4em] text-primary">OUR OFFICES</div>
          <h2 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Four hubs, one team</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4 text-sm">
            {BUSINESS.offices.map((o) => (
              <div key={o.city} className="rounded-xl border border-border bg-card p-5">
                <div className="text-[10px] tracking-[0.3em] text-primary uppercase">{o.role}</div>
                <div className="mt-2 font-medium">{o.city}</div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{o.address}</p>
                <div className="mt-3 text-xs">
                  <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="text-primary hover:underline block">{o.phone}</a>
                  <a href={`mailto:${o.email}`} className="text-primary hover:underline block mt-0.5">{o.email}</a>
                  <div className="mt-2 text-muted-foreground">{o.hours}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
          <div className="text-[10px] tracking-[0.4em] text-primary">OUR GUARANTEE</div>
          <h2 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Four promises on every export</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BUSINESS.guarantees.map((g) => (
              <div key={g.t} className="rounded-xl border border-border bg-card p-5">
                <div className="text-primary text-xl">✓</div>
                <div className="mt-2 font-medium text-sm">{g.t}</div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{g.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
