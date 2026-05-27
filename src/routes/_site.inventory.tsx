import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { db, useDB, type Vehicle } from "@/lib/data-store";

export const Route = createFileRoute("/_site/inventory")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://nortaxflow.com/inventory" },
      { title: "Inventory — Nortax Global" },
      { name: "description", content: "Search luxury, performance, hybrid and electric vehicles by brand, body type and price. Worldwide export and door-to-door shipping included." },
    ],
  }),
  component: Inventory,
});

type SortKey = "newest" | "price_asc" | "price_desc" | "year_desc" | "mileage_asc";

function Inventory() {
  const { vehicles, loading } = useDB();

  const brands = useMemo(() => Array.from(new Set(vehicles.map((v) => v.brand))).sort(), [vehicles]);
  const bodyTypes = useMemo(() => Array.from(new Set(vehicles.map((v) => v.bodyStyle).filter(Boolean))).sort(), [vehicles]);
  const fuels = useMemo(() => Array.from(new Set(vehicles.map((v) => v.fuel))).sort(), [vehicles]);
  const drivetrains = useMemo(() => Array.from(new Set(vehicles.map((v) => v.drivetrain))).sort(), [vehicles]);

  const maxPrice = useMemo(() => Math.max(200000, ...vehicles.map((v) => v.price)), [vehicles]);

  const [brand, setBrand] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [fuel, setFuel] = useState<string>("");
  const [drivetrain, setDrivetrain] = useState<string>("");
  const [query, setQuery] = useState("");
  const [price, setPrice] = useState<number>(maxPrice);
  const [sort, setSort] = useState<SortKey>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [detail, setDetail] = useState<Vehicle | null>(null);
  const [inquireFor, setInquireFor] = useState<Vehicle | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = vehicles.filter((v) => {
      if (brand && v.brand !== brand) return false;
      if (body && v.bodyStyle !== body) return false;
      if (fuel && v.fuel !== fuel) return false;
      if (drivetrain && v.drivetrain !== drivetrain) return false;
      if (v.price > price) return false;
      if (!q) return true;
      return [v.brand, v.model, v.trim, v.bodyStyle, v.exteriorColor, String(v.year), v.location, ...(v.features ?? [])]
        .join(" ").toLowerCase().includes(q);
    });
    switch (sort) {
      case "price_asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price_desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "year_desc": list = [...list].sort((a, b) => b.year - a.year); break;
      case "mileage_asc": list = [...list].sort((a, b) => a.mileage - b.mileage); break;
    }
    return list;
  }, [vehicles, brand, body, fuel, drivetrain, query, price, sort]);

  const activeCount = [brand, body, fuel, drivetrain].filter(Boolean).length + (price < maxPrice ? 1 : 0);

  function reset() {
    setBrand(""); setBody(""); setFuel(""); setDrivetrain("");
    setQuery(""); setPrice(maxPrice); setSort("newest");
  }

  return (
    <section className="mx-auto max-w-7xl px-5 sm:px-8 py-10 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-light">Inventory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading ? "Loading…" : `${filtered.length} of ${vehicles.length} vehicles`} · Export worldwide.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-md border border-border bg-card px-3 py-2 text-xs outline-none focus:border-primary">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low → high</option>
            <option value="price_desc">Price: high → low</option>
            <option value="year_desc">Year: newest</option>
            <option value="mileage_asc">Lowest mileage</option>
          </select>
          <button onClick={() => setFiltersOpen((v) => !v)} className="lg:hidden rounded-md border border-border px-3 py-2 text-xs">
            Filters{activeCount ? ` · ${activeCount}` : ""}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search brand, model, year, color, features…"
          className="w-full rounded-md border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Filters panel — desktop sticky / mobile collapsible */}
        <aside className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
          <div className="rounded-xl border border-border bg-card p-5 lg:sticky lg:top-24 space-y-5">
            <FilterGroup label="Brand">
              <ChipRow value={brand} setValue={setBrand} options={brands} />
            </FilterGroup>
            <FilterGroup label="Body type">
              <ChipRow value={body} setValue={setBody} options={bodyTypes} />
            </FilterGroup>
            <FilterGroup label="Fuel">
              <ChipRow value={fuel} setValue={setFuel} options={fuels} />
            </FilterGroup>
            <FilterGroup label="Drivetrain">
              <ChipRow value={drivetrain} setValue={setDrivetrain} options={drivetrains} />
            </FilterGroup>
            <FilterGroup label={`Max price: $${price.toLocaleString()}`}>
              <input
                type="range" min={20000} max={maxPrice} step={1000} value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                <span>$20k</span><span>${(maxPrice / 1000).toFixed(0)}k</span>
              </div>
            </FilterGroup>
            {activeCount > 0 && (
              <button onClick={reset} className="w-full rounded-md border border-border py-2 text-xs hover:border-primary">
                Reset filters ({activeCount})
              </button>
            )}
          </div>
        </aside>

        <div>
          {/* Sourcing banner */}
          <Link
            to="/request-vehicle"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-gradient-to-r from-primary/10 to-transparent p-5 hover:border-primary transition"
          >
            <div>
              <div className="text-xs tracking-[0.2em] text-primary">🔎 SOURCING SERVICE</div>
              <div className="mt-1 text-base sm:text-lg font-medium">Can't find your dream car? We'll source it.</div>
              <div className="text-sm text-muted-foreground">Tell us the make, model and budget — our global network finds it and ships it to you.</div>
            </div>
            <span className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Request a vehicle →</span>
          </Link>

          {!loading && filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <p className="text-sm text-muted-foreground">No vehicles match your search.</p>
              <Link to="/request-vehicle" className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">Request this car instead →</Link>
            </div>
          )}

          <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {loading && filtered.length === 0 && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-muted rounded" />
                  <div className="h-4 w-2/3 bg-muted rounded" />
                  <div className="h-3 w-1/2 bg-muted rounded" />
                  <div className="h-8 w-full bg-muted rounded mt-3" />
                </div>
              </div>
            ))}
            {filtered.map((v) => (
              <VehicleCard key={v.id} v={v} onOpen={() => setDetail(v)} onInquire={() => setInquireFor(v)} />
            ))}
          </div>
        </div>
      </div>

      {detail && <DetailModal v={detail} onClose={() => setDetail(null)} onInquire={() => { setInquireFor(detail); setDetail(null); }} />}
      {inquireFor && <InquireModal vehicle={inquireFor} onClose={() => setInquireFor(null)} />}
    </section>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">{label}</div>
      {children}
    </div>
  );
}

function ChipRow({ value, setValue, options }: { value: string; setValue: (s: string) => void; options: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Chip active={!value} onClick={() => setValue("")}>All</Chip>
      {options.map((o) => (
        <Chip key={o} active={value === o} onClick={() => setValue(o)}>{o}</Chip>
      ))}
    </div>
  );
}

function Chip({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1 text-[11px] border transition ${active ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}>
      {children}
    </button>
  );
}

function priceRange(v: Vehicle) {
  if (v.priceMin && v.priceMax && v.priceMin !== v.priceMax) {
    return `$${(v.priceMin / 1000).toFixed(0)}k – $${(v.priceMax / 1000).toFixed(0)}k`;
  }
  return `$${v.price.toLocaleString()}`;
}

function VehicleCard({ v, onOpen, onInquire }: { v: Vehicle; onOpen: () => void; onInquire: () => void }) {
  return (
    <article className="rounded-xl border border-border bg-card overflow-hidden flex flex-col group">
      <button onClick={onOpen} className="block text-left">
        <div className="aspect-[4/3] overflow-hidden bg-muted relative">
          <img src={v.image} alt={`${v.year} ${v.brand} ${v.model} ${v.trim}`} className="h-full w-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" width={1200} height={900} />
          <span className="absolute top-2 left-2 rounded-full bg-black/60 backdrop-blur px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">{v.bodyStyle}</span>
          <span className="absolute top-2 right-2 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary-foreground">{v.fuel}</span>
        </div>
      </button>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground tracking-widest uppercase">{v.brand}</div>
            <div className="mt-1 font-medium truncate">{v.year} {v.model}</div>
            <div className="text-xs text-muted-foreground truncate">{v.trim}</div>
          </div>
          <span className="font-mono text-[10px] text-primary/70 shrink-0">{v.stock}</span>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          <Spec label="Mileage" v={`${v.mileage.toLocaleString()} mi`} />
          <Spec label="Drivetrain" v={v.drivetrain} />
          {v.horsepower && <Spec label="Power" v={`${v.horsepower} hp`} />}
          {v.fuelEconomy.combined && <Spec label="Econ." v={`${v.fuelEconomy.combined} ${v.fuelEconomy.unit ?? "mpg"}`} />}
        </dl>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-primary text-lg font-medium leading-none">{priceRange(v)}</div>
            <div className="mt-1 text-[10px] text-muted-foreground">List ${v.price.toLocaleString()}</div>
          </div>
          <span className="text-[11px] text-muted-foreground text-right max-w-[50%] truncate">{v.location}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={onOpen} className="rounded-md border border-border py-2 text-xs hover:border-primary">Details</button>
          <button onClick={onInquire} className="rounded-md bg-primary py-2 text-xs font-medium text-primary-foreground hover:opacity-90">Buy / Inquire</button>
        </div>
      </div>
    </article>
  );
}

function Spec({ label, v }: { label: string; v: string }) {
  return (
    <>
      <dt className="text-muted-foreground uppercase tracking-wider">{label}</dt>
      <dd className="text-foreground/90 truncate text-right">{v}</dd>
    </>
  );
}

function DetailModal({ v, onClose, onInquire }: { v: Vehicle; onClose: () => void; onInquire: () => void }) {
  const dim = v.dimensions ?? {};
  const econ = v.fuelEconomy ?? {};
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="w-full sm:max-w-4xl bg-card border border-border sm:rounded-2xl overflow-hidden max-h-[100dvh] sm:max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="relative aspect-[16/10] bg-muted shrink-0">
          <img src={v.image} alt={`${v.year} ${v.brand} ${v.model}`} className="h-full w-full object-cover" />
          <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 h-9 w-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <div className="absolute bottom-3 left-3 flex gap-2">
            <span className="rounded-full bg-black/60 backdrop-blur px-2.5 py-1 text-[10px] uppercase tracking-wider text-white">{v.bodyStyle}</span>
            <span className="rounded-full bg-primary/90 px-2.5 py-1 text-[10px] uppercase tracking-wider text-primary-foreground">{v.fuel}</span>
          </div>
        </div>

        <div className="p-5 sm:p-7 overflow-y-auto">
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-primary">{v.brand}</div>
              <h2 className="text-2xl sm:text-3xl font-light mt-1">{v.year} {v.model}</h2>
              <div className="text-sm text-muted-foreground">{v.trim}</div>
            </div>
            <div className="text-right">
              <div className="text-primary text-2xl font-light">{priceRange(v)}</div>
              <div className="text-[11px] text-muted-foreground">List ${v.price.toLocaleString()}</div>
              <div className="text-[10px] text-muted-foreground font-mono mt-1">{v.stock}</div>
            </div>
          </div>

          {v.description && (
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{v.description}</p>
          )}

          {/* Performance */}
          {(v.horsepower || v.torque || v.topSpeed || v.acceleration) && (
            <Section title="Performance">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {v.horsepower && <Stat label="Horsepower" v={`${v.horsepower} hp`} />}
                {v.torque && <Stat label="Torque" v={v.torque} />}
                {v.acceleration && <Stat label="0–60" v={v.acceleration.replace("0–60 in ", "")} />}
                {v.topSpeed && <Stat label="Top speed" v={v.topSpeed} />}
              </div>
            </Section>
          )}

          {/* Powertrain */}
          <Section title="Powertrain">
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-sm">
              <SpecRow label="Engine" v={v.engine} />
              <SpecRow label="Fuel" v={v.fuel} />
              <SpecRow label="Drivetrain" v={v.drivetrain} />
              <SpecRow label="Transmission" v={v.transmission} />
              {econ.city != null && <SpecRow label="City" v={`${econ.city} ${econ.unit ?? "mpg"}`} />}
              {econ.highway != null && <SpecRow label="Highway" v={`${econ.highway} ${econ.unit ?? "mpg"}`} />}
              {econ.combined != null && <SpecRow label="Combined" v={`${econ.combined} ${econ.unit ?? "mpg"}`} />}
              {econ.range_mi != null && <SpecRow label="EV range" v={`${econ.range_mi} mi`} />}
            </dl>
          </Section>

          {/* Dimensions */}
          {Object.keys(dim).length > 0 && (
            <Section title="Dimensions & capacity">
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-sm">
                {dim.length && <SpecRow label="Length" v={dim.length} />}
                {dim.width && <SpecRow label="Width" v={dim.width} />}
                {dim.height && <SpecRow label="Height" v={dim.height} />}
                {dim.wheelbase && <SpecRow label="Wheelbase" v={dim.wheelbase} />}
                {dim.seating && <SpecRow label="Seating" v={`${dim.seating} passengers`} />}
                {dim.cargo && <SpecRow label="Cargo" v={dim.cargo} />}
                {dim.bed_length && <SpecRow label="Bed length" v={dim.bed_length} />}
                {dim.payload && <SpecRow label="Payload" v={dim.payload} />}
                {dim.towing && <SpecRow label="Towing" v={dim.towing} />}
                {dim.curb_weight && <SpecRow label="Curb weight" v={dim.curb_weight} />}
              </dl>
            </Section>
          )}

          {/* Features */}
          {v.features.length > 0 && (
            <Section title="Features & equipment">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2 text-sm">
                {v.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                    <span className="text-foreground/90">{f}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Identity */}
          <Section title="Vehicle identity">
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-sm">
              <SpecRow label="Exterior" v={v.exteriorColor} />
              <SpecRow label="Interior" v={v.interiorColor} />
              <SpecRow label="Location" v={v.location} />
              <SpecRow label="VIN" v={v.vin} mono />
              <SpecRow label="Mileage" v={`${v.mileage.toLocaleString()} mi`} />
              <SpecRow label="Body" v={v.bodyStyle} />
            </dl>
          </Section>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button onClick={onInquire} className="rounded-full border border-primary/40 py-3 text-sm text-primary hover:bg-primary/10">Request information</button>
            <button onClick={onInquire} className="rounded-full bg-primary py-3 text-center text-sm font-medium text-primary-foreground hover:opacity-90">
              Buy & arrange export →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-7 border-t border-border pt-5">
      <h3 className="text-[10px] uppercase tracking-[0.22em] text-primary mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Stat({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <div className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-light">{v}</div>
    </div>
  );
}

function SpecRow({ label, v, mono }: { label: string; v: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 ${mono ? "font-mono text-xs break-all" : ""}`}>{v}</dd>
    </div>
  );
}

function InquireModal({ vehicle, onClose }: { vehicle: Vehicle; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", body: `I'd like to buy the ${vehicle.year} ${vehicle.brand} ${vehicle.model} (${vehicle.stock}) and arrange export.` });
  const [sent, setSent] = useState(false);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="w-full sm:max-w-md bg-card border border-border sm:rounded-2xl p-6" onClick={(e) => e.stopPropagation()}>
        {sent ? (
          <>
            <div className="text-primary text-sm tracking-widest">SENT</div>
            <h2 className="mt-2 text-xl font-light">Inquiry received</h2>
            <p className="mt-2 text-sm text-muted-foreground">A NORTAX specialist will contact you shortly regarding {vehicle.stock} and arrange export shipping.</p>
            <button onClick={onClose} className="mt-6 w-full rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground">Close</button>
          </>
        ) : (
          <>
            <div className="text-primary text-xs tracking-widest">INQUIRY · {vehicle.stock}</div>
            <h2 className="mt-2 text-xl font-light">Buy / request information</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                db.addMessage({ source: "bestdealsautos", kind: "inquiry", vehicleId: vehicle.id, ...form });
                setSent(true);
              }}
              className="mt-4 space-y-3"
            >
              <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-md bg-input border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-md bg-input border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
              <textarea required rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full rounded-md bg-input border border-border px-3 py-2 text-sm outline-none focus:border-primary resize-none" />
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="flex-1 rounded-md border border-border py-2 text-sm">Cancel</button>
                <button className="flex-1 rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground">Send</button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
