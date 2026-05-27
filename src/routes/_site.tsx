import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import logo from "@/assets/nortaxi-logo.png";
import { FloatingChat } from "@/components/FloatingChat";
import { BUSINESS } from "@/lib/business-info";

export const Route = createFileRoute("/_site")({
  head: () => ({
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "AutoDealer",
        name: BUSINESS.legalName,
        alternateName: BUSINESS.brand,
        url: "https://nortaxflow.com",
        telephone: BUSINESS.supportPhone,
        email: BUSINESS.emails.sales,
        priceRange: "$$$",
        areaServed: "Worldwide",
      }),
    }],
  }),
  component: Layout,
});

const nav = [
  { to: "/", label: "Home" },
  { to: "/inventory", label: "Inventory" },
  { to: "/shipping", label: "Shipping & Exports" },
  { to: "/flights", label: "Flights" },
  { to: "/hotels", label: "Hotels" },
  { to: "/tracking", label: "Track" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function Layout() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const tapCount = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopyrightTap = () => {
    tapCount.current += 1;
    if (tapTimer.current) clearTimeout(tapTimer.current);
    if (tapCount.current >= 3) {
      tapCount.current = 0;
      navigate({ to: "/admin" });
      return;
    }
    tapTimer.current = setTimeout(() => { tapCount.current = 0; }, 1500);
  };
  return (
    <div data-brand="nortax" className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 sticky top-0 z-40 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 py-3 gap-3">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <img src={logo} alt="Nortax Global" className="h-12 w-auto shrink-0" width={1024} height={1024} loading="eager" />
            <span className="hidden sm:flex flex-col leading-tight">
              <span className="font-display text-base text-primary font-semibold">NORTAX</span>
              <span className="text-[10px] tracking-[0.32em] text-muted-foreground">GLOBAL · LUXURY AUTOMOTIVE</span>
            </span>
          </Link>
          <nav className="hidden xl:flex items-center gap-6 text-sm">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`transition hover:text-primary whitespace-nowrap ${loc.pathname === n.to ? "text-primary" : "text-muted-foreground"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <button onClick={() => setOpen((o) => !o)} className="xl:hidden p-2 text-foreground" aria-label="Menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18"/> : <path d="M4 7h16M4 12h16M4 17h16"/>}
            </svg>
          </button>
        </div>
        {open && (
          <div className="xl:hidden border-t border-border bg-background">
            <nav className="flex flex-col px-5 py-3 text-sm">
              {nav.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className={`py-2.5 ${loc.pathname === n.to ? "text-primary" : "text-muted-foreground"}`}>{n.label}</Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main><Outlet /></main>

      <footer className="border-t border-border/60 mt-24 bg-card/30">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14 grid gap-10 md:grid-cols-12 text-sm">
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <img src={logo} alt="" className="h-10 w-auto" loading="lazy" width={1024} height={1024} />
              <div>
                <div className="font-display text-base text-primary font-semibold">NORTAX</div>
                <div className="text-[10px] tracking-[0.32em] text-muted-foreground">GLOBAL · LUXURY AUTOMOTIVE</div>
              </div>
            </div>
            <p className="mt-4 text-muted-foreground max-w-sm leading-relaxed">
              {BUSINESS.description}
            </p>
            <div className="mt-5 space-y-1 text-xs">
              <a href={`tel:${BUSINESS.supportPhone.replace(/\s/g, "")}`} className="block text-primary hover:underline">{BUSINESS.supportPhone}</a>
              <a href={`mailto:${BUSINESS.emails.sales}`} className="block text-primary hover:underline">{BUSINESS.emails.sales}</a>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="text-[10px] tracking-[0.3em] text-primary mb-3 uppercase">Cars & Exports</div>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/inventory" className="hover:text-primary">Inventory</Link></li>
              <li><Link to="/request-vehicle" className="hover:text-primary">Source a car</Link></li>
              <li><Link to="/shipping" className="hover:text-primary">Shipping</Link></li>
              <li><Link to="/tracking" className="hover:text-primary">Track shipment</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-[10px] tracking-[0.3em] text-primary mb-3 uppercase">Travel</div>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/flights" className="hover:text-primary">Flights</Link></li>
              <li><Link to="/hotels" className="hover:text-primary">Hotels</Link></li>
              <li><Link to="/flight-tracking" className="hover:text-primary">Flight tracking</Link></li>
              <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-[10px] tracking-[0.3em] text-primary mb-3 uppercase">Headquarters</div>
            <div className="text-foreground/90 font-medium">{BUSINESS.offices[0].city}</div>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{BUSINESS.offices[0].address}</p>
            <div className="mt-3 text-[10px] tracking-[0.3em] text-primary uppercase">Licensed & Certified</div>
            <p className="mt-1 text-xs text-muted-foreground">{BUSINESS.licenses[0].number} · C-TPAT · ISO 9001</p>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-5 text-xs text-muted-foreground flex flex-wrap justify-between gap-3">
            <span onClick={handleCopyrightTap} className="cursor-default select-none">© {new Date().getFullYear()} {BUSINESS.legalName} · All rights reserved.</span>
            <div className="flex flex-wrap gap-4">
              <Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-primary">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

      <FloatingChat source="bestdealsautos" />
    </div>
  );
}
