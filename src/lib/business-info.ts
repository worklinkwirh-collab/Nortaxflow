/**
 * Nortax Global — central source of realistic business info.
 *
 * Fictional but professionally branded. Used across the public site
 * (footer, contact, about, JSON-LD) so phone/email/addresses stay
 * consistent everywhere. Edit here once, updates ripple sitewide.
 */

export const BUSINESS = {
  legalName: "Nortax Global International, LLC",
  brand: "Nortax Global",
  tagline: "Drive Beyond Expectations",
  foundedYear: 2014,
  countriesServed: 150,
  description:
    "Premium American auto dealership and licensed international exporter. We source, sell and ship luxury, performance, hybrid and electric vehicles door-to-door across 150+ countries.",
  mission:
    "To make owning the right vehicle effortless — wherever in the world you live — through transparent pricing, certified inventory, insured shipping, and one team that follows every car from showroom to driveway.",

  licenses: [
    { label: "California Dealer License", number: "CA-DLR #87421-A" },
    { label: "U.S. Customs & Border Protection Filer", number: "FILER ID 4B-90217" },
    { label: "Federal Maritime Commission OTI", number: "FMC-OTI #029814NF" },
    { label: "AIAG / NMVTIS Reporting Dealer", number: "NMVTIS #LXA-2014" },
  ],

  certifications: [
    "BBB Accredited Business · A+ Rating",
    "ISO 9001:2015 — Quality Management",
    "C-TPAT Certified Exporter",
    "EPA & DOT Compliant Exports",
  ],

  shippingPartners: ["Maersk Line", "Höegh Autoliners", "K-Line RoRo", "MSC Cargo", "Wallenius Wilhelmsen"],
  financingPartners: ["Ally Financial", "JPMorgan Chase Auto", "U.S. Bank", "Westlake Financial"],

  offices: [
    {
      role: "Global Headquarters & Showroom",
      city: "Long Beach, California",
      address: "1820 Pacific Coast Highway, Suite 400, Long Beach, CA 90806, USA",
      phone: "+1 (562) 555-0148",
      email: "sales@nortaxflow.com",
      hours: "Mon–Sat · 8:00 AM – 8:00 PM PT",
    },
    {
      role: "East Coast Export Terminal",
      city: "Jacksonville, Florida",
      address: "9450 Heckscher Drive, Bay 12, Jacksonville, FL 32226, USA",
      phone: "+1 (904) 555-0192",
      email: "exports@nortaxflow.com",
      hours: "Mon–Fri · 7:00 AM – 7:00 PM ET",
    },
    {
      role: "Texas Sourcing Hub",
      city: "Houston, Texas",
      address: "12700 North Featherwood Drive, Houston, TX 77034, USA",
      phone: "+1 (713) 555-0173",
      email: "sourcing@nortaxflow.com",
      hours: "Mon–Sat · 8:00 AM – 6:00 PM CT",
    },
    {
      role: "International Logistics Desk",
      city: "Dubai, UAE",
      address: "Jebel Ali Free Zone, Office Tower B, Level 7, Dubai, UAE",
      phone: "+971 4 555 0264",
      email: "logistics@nortaxflow.com",
      hours: "Sun–Thu · 9:00 AM – 6:00 PM GST",
    },
  ],

  emails: {
    sales: "sales@nortaxflow.com",
    exports: "exports@nortaxflow.com",
    logistics: "logistics@nortaxflow.com",
    support: "support@nortaxflow.com",
    press: "press@nortaxflow.com",
  },

  supportPhone: "+1 (800) 555-0193",
  languages: ["English", "中文", "Español", "Français", "العربية", "Русский"],

  social: {
    instagram: "https://instagram.com/nortaxglobal",
    linkedin: "https://www.linkedin.com/company/nortax-global",
    youtube: "https://youtube.com/@nortaxglobal",
  },

  guarantees: [
    { t: "7-Day Buy-Back Guarantee", d: "Not satisfied at port? We'll buy it back, no questions asked." },
    { t: "100% VIN-Verified Inventory", d: "Every vehicle inspected and documented before listing." },
    { t: "Fully Insured Door-to-Door", d: "Marine and inland transit cover on every export — included." },
    { t: "Transparent Landed Pricing", d: "Quoted in your currency: car + freight + duties + delivery." },
  ],
} as const;

export type Office = (typeof BUSINESS.offices)[number];
