import { createFileRoute, Link } from "@tanstack/react-router";
import { useDB } from "@/lib/data-store";
import heroBg from "@/assets/longxing-hero.jpg";
import shippingBg from "@/assets/longxing-shipping.jpg";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Nortax Global — Global Auto Logistics, Exports & Travel" },
      { name: "description", content: "Buy premium vehicles, request any car worldwide, ship door-to-door globally, book flights and hotels — all from one trusted platform with live ✈️ and 📦 tracking." },
      { property: "og:url", content: "https://nortaxflow.com/" },
      { property: "og:title", content: "Nortax Global — Logistics & Exports" },
      { property: "og:description", content: "Cars, global shipping, flights, and hotels — one platform, one admin, worldwide reach." },
    ],
  }),
  component: Home,
});

const pillars = [
  { to: "/inventory", t: "Browse & buy vehicles", d: "Curated luxury and performance cars ready for export anywhere.", icon: "🚗" },
  { to: "/request-vehicle", t: "Can't find your dream car?", d: "Tell us what you want — we'll source it from our global network.", icon: "🔎" },
  { to: "/shipping", t: "Global shipping & exports", d: "Door-to-door auto export, parcels, freight — residential or office pickup.", icon: "📦" },
  { to: "/flights", t: "Flights & reservations", d: "Worldwide flight bookings with seat, cabin, and itinerary support.", icon: "✈️" },
  { to: "/hotels", t: "Hotels & holidays", d: "Stays and holiday packages anywhere in the world.", icon: "🏨" },
  { to: "/tracking", t: "Live tracking", d: "📦 cargo and ✈️ flights — map view in real time.", icon: "🛰️" },
] as const;

function Home() {
  const { vehicles } = useDB();
  const featured = vehicles.slice(0, 3);
  return (
    <>
      {/* HERO with cinematic driving background */}
      <section className="relative overflow-hidden min-h-[92vh] flex items-center">
        <img
          src={heroBg}
          alt="Luxury fleet driving along coastal highway at golden hour"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          width={1920}
          height={1080}
          fetchPriority="high"
        />
        {/* Cinematic overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.82_0.14_80/0.18),transparent_60%)]" />

        {/* Driving line accent */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
        <div className="pointer-events-none absolute bottom-4 left-0 right-0 text-2xl opacity-40 lx-drive">🚗</div>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-24 sm:py-32 w-full">
          <div className="lx-fade-up max-w-3xl">
            <div className="inline-flex items-center gap-3 text-[10px] sm:text-xs tracking-[0.45em] text-primary border border-primary/40 rounded-full px-4 py-1.5 backdrop-blur-sm bg-background/30">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              EST · GLOBAL AUTO DEALERS & EXPORTERS
            </div>

            <h1 className="mt-7 leading-[0.95]">
              <span className="block font-display text-5xl sm:text-7xl md:text-8xl font-bold text-foreground" style={{ letterSpacing: "0.04em" }}>
                NORTAX
              </span>
              <span className="block font-display text-2xl sm:text-4xl md:text-5xl text-primary mt-2" style={{ letterSpacing: "0.32em" }}>
                AUTOS
              </span>
            </h1>

            <p className="mt-8 font-cormorant text-2xl sm:text-3xl md:text-4xl italic text-foreground/90 leading-tight max-w-2xl">
              Dealers of <span className="text-primary">all kinds of cars</span> —
              delivered worldwide, <span className="text-primary">globally</span>.
            </p>

            <p className="mt-6 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
              Our car shipping and export network powers everything NORTAX does — sourcing any vehicle on earth and delivering it door-to-door across 150+ countries. Flights and hotels come along for the ride.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/inventory" className="group rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90 shadow-[0_10px_40px_-10px_oklch(0.82_0.14_80/0.55)] transition">
                Browse Inventory <span className="inline-block transition group-hover:translate-x-1">→</span>
              </Link>
              <Link to="/request-vehicle" className="rounded-full border border-primary/40 px-7 py-3.5 text-sm text-primary hover:bg-primary/10 backdrop-blur-sm transition">
                Source a vehicle
              </Link>
              <Link to="/shipping" className="rounded-full border border-border px-7 py-3.5 text-sm hover:border-primary backdrop-blur-sm bg-background/40 transition">
                Ship globally 📦
              </Link>
            </div>

            <div className="mt-14 grid grid-cols-3 gap-6 sm:gap-10 max-w-xl border-t border-border/60 pt-8">
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-primary">{vehicles.length}+</div>
                <div className="mt-1 text-[10px] sm:text-xs tracking-[0.2em] text-muted-foreground">VEHICLES IN STOCK</div>
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-primary">150+</div>
                <div className="mt-1 text-[10px] sm:text-xs tracking-[0.2em] text-muted-foreground">COUNTRIES SERVED</div>
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-primary">24/7</div>
                <div className="mt-1 text-[10px] sm:text-xs tracking-[0.2em] text-muted-foreground">LIVE TRACKING</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shipping showcase band with driving cars background */}
      <section className="relative overflow-hidden border-y border-border/60">
        <img src={shippingBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-xl">
            <div className="text-[10px] tracking-[0.4em] text-primary">GLOBAL EXPORTS</div>
            <h2 className="mt-3 font-serif-brand text-3xl sm:text-5xl font-semibold leading-tight">
              From our showroom to <span className="italic text-primary">your driveway</span> — anywhere on earth.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
              Roll-on/roll-off vessels, container freight, and door-to-door delivery — every car insured, tracked, and handled by our export specialists.
            </p>
            <Link to="/shipping" className="mt-6 inline-flex items-center gap-2 text-sm text-primary hover:underline">
              Explore shipping & exports →
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <div className="text-[10px] tracking-[0.4em] text-primary">THE NORTAX EXPERIENCE</div>
        <h2 className="mt-3 font-serif-brand text-3xl sm:text-5xl font-semibold">Everything under one roof</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-2xl">Cars, exports, travel — coordinated by one admin team with one shared tracking system.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <Link key={p.to} to={p.to} className="group rounded-2xl border border-border bg-card p-6 hover:border-primary transition">
              <div className="text-3xl">{p.icon}</div>
              <div className="mt-4 text-base font-medium">{p.t}</div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.d}</p>
              <div className="mt-5 text-xs text-primary group-hover:translate-x-1 transition">Open →</div>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-light">Featured vehicles</h2>
            <Link to="/inventory" className="text-sm text-primary hover:underline">See all →</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((v) => (
              <Link key={v.id} to="/inventory" className="group rounded-xl border border-border bg-card overflow-hidden hover:border-primary transition">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img src={v.image} alt={`${v.year} ${v.brand} ${v.model}`} className="h-full w-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" width={1200} height={900} />
                </div>
                <div className="p-5">
                  <div className="text-[11px] text-muted-foreground tracking-widest">{v.brand.toUpperCase()}</div>
                  <div className="mt-1 font-medium">{v.model}</div>
                  <div className="text-xs text-muted-foreground">{v.trim}</div>
                  <div className="mt-4 flex justify-between text-sm">
                    <span className="text-muted-foreground">{v.year} · {v.location}</span>
                    <span className="text-primary">${v.price.toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Trust badges */}
      <section className="border-y border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { t: "Verified Inventory", d: "Every VIN inspected & documented" },
            { t: "Insured Shipping", d: "Cargo cover on every export" },
            { t: "Customs Cleared", d: "Brokerage in 100+ markets" },
            { t: "24/7 Live Tracking", d: "📦 + ✈️ on one dashboard" },
          ].map((b) => (
            <div key={b.t}>
              <div className="text-sm font-semibold text-primary">{b.t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{b.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping timeline */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <div className="text-[10px] tracking-[0.4em] text-primary">HOW EXPORTS WORK</div>
        <h2 className="mt-3 font-serif-brand text-3xl sm:text-4xl font-semibold">From order to driveway in 4 steps</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "01", t: "Reserve", d: "Pick a vehicle or request sourcing. We confirm specs and total landed cost." },
            { n: "02", t: "Pay & Document", d: "Secure payment, title transfer, export paperwork and insurance." },
            { n: "03", t: "Ship Worldwide", d: "RoRo or container loading at port. Live 📦 tracking from day one." },
            { n: "04", t: "Door Delivery", d: "Customs clearance and inland transport to your home or business." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-border bg-card p-6">
              <div className="font-display text-3xl text-primary">{s.n}</div>
              <div className="mt-3 font-medium">{s.t}</div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
          <div className="text-[10px] tracking-[0.4em] text-primary">CLIENT STORIES</div>
          <h2 className="mt-3 font-serif-brand text-3xl sm:text-4xl font-semibold">Trusted by buyers worldwide</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { q: "Sourced an exact-spec Land Cruiser and delivered it to Lagos in six weeks. Paperwork was flawless.", n: "Adewale O.", r: "Importer · Nigeria" },
              { q: "The live tracking made the whole export feel effortless — I watched my GLE cross the Atlantic in real time.", n: "Maria S.", r: "Private buyer · Brazil" },
              { q: "Booked a fleet of three pickups plus the team's flights for inspection. One invoice, one contact.", n: "Yusuf A.", r: "Fleet manager · UAE" },
            ].map((t) => (
              <figure key={t.n} className="rounded-2xl border border-border bg-card p-6">
                <div className="text-primary text-lg">★★★★★</div>
                <blockquote className="mt-3 text-sm text-foreground/90 leading-relaxed">"{t.q}"</blockquote>
                <figcaption className="mt-4 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{t.n}</span> · {t.r}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Financing + contact band */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-8">
          <div className="text-[10px] tracking-[0.4em] text-primary">FINANCING & PAYMENT</div>
          <h3 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Flexible ways to pay</h3>
          <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
            <li>✓ Bank wire (USD, EUR, GBP, CNY)</li>
            <li>✓ Escrow-backed transactions for high-value vehicles</li>
            <li>✓ Letters of credit for dealer & fleet orders</li>
            <li>✓ Split payment: deposit on reservation, balance before shipping</li>
            <li>✓ Financing partners available in select markets</li>
          </ul>
          <Link to="/contact" className="mt-6 inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">Request a quote</Link>
        </div>
        <div className="rounded-2xl border border-border bg-card p-8">
          <div className="text-[10px] tracking-[0.4em] text-primary">CONTACT & HOURS</div>
          <h3 className="mt-3 font-serif-brand text-2xl sm:text-3xl font-semibold">Talk to a specialist</h3>
          <div className="mt-5 space-y-3 text-sm">
            <div><span className="text-muted-foreground">Sales & exports:</span> <a href="mailto:sales@nortaxflow.com" className="text-primary hover:underline">sales@nortaxflow.com</a></div>
            <div><span className="text-muted-foreground">Logistics desk:</span> <a href="mailto:logistics@nortaxflow.com" className="text-primary hover:underline">logistics@nortaxflow.com</a></div>
            <div><span className="text-muted-foreground">Hours:</span> 24/7 global support</div>
            <div><span className="text-muted-foreground">Languages:</span> English · 中文 · Español · Français · العربية</div>
          </div>
          <Link to="/contact" className="mt-6 inline-block rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10">Open contact form</Link>
        </div>
      </section>
    </>
  );
}
