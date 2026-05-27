import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/business-info";

export const Route = createFileRoute("/_site/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Nortax Global" },
      { name: "description", content: "How Nortax Global collects, uses and protects your information." },
      { property: "og:url", content: "https://nortaxflow.com/privacy-policy" },
      { property: "og:title", content: "Privacy Policy — Nortax Global" },
    ],
    links: [{ rel: "canonical", href: "https://nortaxflow.com/privacy-policy" }],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <article className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16 prose prose-invert">
      <div className="text-primary text-xs tracking-[0.4em]">LEGAL</div>
      <h1 className="mt-2 font-serif-brand text-3xl sm:text-5xl font-semibold">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90">
        <section>
          <h2 className="text-lg font-semibold mb-2">1. Who we are</h2>
          <p>{BUSINESS.legalName} ("Nortax Global", "we", "us") is a U.S. licensed auto dealership and international vehicle exporter operating at <a className="text-primary" href="https://nortaxflow.com">nortaxflow.com</a>. Headquarters: {BUSINESS.offices[0].address}.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">2. Information we collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Contact details you provide (name, email, phone) when you submit a vehicle inquiry, contact form, shipping or travel request.</li>
            <li>Vehicle preferences, destination country, and other request specifics.</li>
            <li>Standard server logs (IP address, user agent, timestamps) for security and analytics.</li>
          </ul>
          <p className="mt-2 text-muted-foreground">We do not collect Social Security numbers, passwords (other than for staff portal accounts), bank account credentials, or full payment card data through this website.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">3. How we use it</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To respond to your inquiries and prepare quotes.</li>
            <li>To coordinate vehicle sourcing, export documentation, and shipping.</li>
            <li>To improve the website, prevent fraud, and meet legal obligations.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">4. Sharing</h2>
          <p>We share information only with the partners required to fulfill your request — shipping carriers, customs brokers, financing partners — and with regulators when legally required. We do not sell your personal information.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">5. Cookies</h2>
          <p>We use a small number of essential cookies for session management and aggregate analytics. No advertising trackers.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">6. Your rights</h2>
          <p>You can request access, correction, or deletion of your personal information at any time by emailing <a className="text-primary" href={`mailto:${BUSINESS.emails.support}`}>{BUSINESS.emails.support}</a>. California residents have additional rights under the CCPA.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">7. Contact</h2>
          <p>{BUSINESS.legalName}<br/>{BUSINESS.offices[0].address}<br/>Email: <a className="text-primary" href={`mailto:${BUSINESS.emails.support}`}>{BUSINESS.emails.support}</a><br/>Phone: {BUSINESS.supportPhone}</p>
        </section>
      </div>
    </article>
  );
}
