import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/business-info";

export const Route = createFileRoute("/_site/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Nortax Global" },
      { name: "description", content: "Terms governing the use of nortaxflow.com and Nortax Global services." },
      { property: "og:url", content: "https://nortaxflow.com/terms" },
      { property: "og:title", content: "Terms of Service — Nortax Global" },
    ],
    links: [{ rel: "canonical", href: "https://nortaxflow.com/terms" }],
  }),
  component: Terms,
});

function Terms() {
  return (
    <article className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-primary text-xs tracking-[0.4em]">LEGAL</div>
      <h1 className="mt-2 font-serif-brand text-3xl sm:text-5xl font-semibold">Terms of Service</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90">
        <section>
          <h2 className="text-lg font-semibold mb-2">1. Agreement</h2>
          <p>By accessing nortaxflow.com you agree to these terms. The website is operated by {BUSINESS.legalName}, a U.S. licensed dealer and international exporter.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">2. Services</h2>
          <p>We provide vehicle sales, sourcing, international export logistics, and related travel coordination. Inquiries submitted through the website are non-binding requests; no sale, shipping contract, or reservation is formed until both parties confirm in writing and any required deposit is settled.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">3. Pricing & quotes</h2>
          <p>Listed prices are estimates in USD unless stated otherwise. Final landed pricing depends on destination country, freight rates, duties, and current inventory.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">4. Acceptable use</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Do not submit false information, impersonate others, or attempt to access non-public areas of the site.</li>
            <li>Do not use the site to launder funds, evade export controls, or violate sanctions.</li>
            <li>Automated scraping is prohibited.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">5. Intellectual property</h2>
          <p>All content, branding, and listings are © {new Date().getFullYear()} {BUSINESS.legalName}. Vehicle photos may be supplied by manufacturers or third parties and remain their property.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">6. Disclaimers</h2>
          <p>The site is provided "as is". Vehicle availability, specifications, and shipping timelines may change without notice. We are not liable for indirect or consequential damages arising from use of the site.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">7. Governing law</h2>
          <p>These terms are governed by the laws of the State of California, USA. Any dispute will be resolved in the courts of Los Angeles County.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">8. Contact</h2>
          <p>Questions? Email <a className="text-primary" href={`mailto:${BUSINESS.emails.support}`}>{BUSINESS.emails.support}</a> or call {BUSINESS.supportPhone}.</p>
        </section>
      </div>
    </article>
  );
}
