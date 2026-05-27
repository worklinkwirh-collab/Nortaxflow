/**
 * Nortax Global — analytics layer.
 *
 * Single, no-op-safe entrypoint for all client-side tracking. Real provider
 * IDs are wired here when ready; until then `track()` and the helpers below
 * are safe to call from anywhere in the app.
 *
 * Providers (drop in IDs to activate):
 *   - GA_MEASUREMENT_ID   → Google Analytics 4         ("G-XXXXXXXXXX")
 *   - CLARITY_PROJECT_ID  → Microsoft Clarity heatmaps ("abcdefghij")
 *   - META_PIXEL_ID       → Meta (Facebook) Pixel      ("1234567890123456")
 *
 * Call initAnalytics() once on the client (already wired in __root.tsx).
 */

// ---------------------------------------------------------------------------
// Provider IDs — leave empty in dev. Fill in via env or hardcode for prod.
// ---------------------------------------------------------------------------
export const GA_MEASUREMENT_ID = "";
export const CLARITY_PROJECT_ID = "";
export const META_PIXEL_ID = "";

// ---------------------------------------------------------------------------
// Event taxonomy — keep names stable, snake_case, prefixed by domain.
// Reuse these constants instead of free-typing strings at call sites.
// ---------------------------------------------------------------------------
export const EVENTS = {
  // Inventory & vehicle
  vehicle_view: "vehicle_view",
  vehicle_inquire: "vehicle_inquire",
  vehicle_filter: "vehicle_filter",
  vehicle_request_source: "vehicle_request_source",

  // Shipping & exports
  shipping_quote_start: "shipping_quote_start",
  shipping_quote_submit: "shipping_quote_submit",
  shipment_track: "shipment_track",

  // Travel
  flight_search: "flight_search",
  hotel_search: "hotel_search",

  // Lead & contact
  contact_submit: "contact_submit",
  chat_open: "chat_open",
  chat_message_sent: "chat_message_sent",

  // Conversion
  cta_click: "cta_click",
  outbound_click: "outbound_click",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS] | (string & {});

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  // --- Google Analytics 4 -------------------------------------------------
  if (GA_MEASUREMENT_ID) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function (...args) { window.dataLayer!.push(args); };
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
  }

  // --- Microsoft Clarity --------------------------------------------------
  if (CLARITY_PROJECT_ID) {
    (function (c: any, l: Document, a: string, r: string, i: string) {
      c[a] = c[a] || function (...args: unknown[]) { (c[a].q = c[a].q || []).push(args); };
      const t = l.createElement(r) as HTMLScriptElement;
      t.async = true;
      t.src = `https://www.clarity.ms/tag/${i}`;
      const y = l.getElementsByTagName(r)[0];
      y.parentNode?.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_PROJECT_ID);
  }

  // --- Meta Pixel ---------------------------------------------------------
  if (META_PIXEL_ID) {
    (function (f: any, b: Document, e: string, v: string) {
      if (f.fbq) return;
      const n: any = f.fbq = function (...args: unknown[]) {
        n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      const t = b.createElement(e) as HTMLScriptElement;
      t.async = true; t.src = v;
      const s = b.getElementsByTagName(e)[0];
      s.parentNode?.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq?.("init", META_PIXEL_ID);
    window.fbq?.("track", "PageView");
  }
}

// ---------------------------------------------------------------------------
// Generic + domain-specific helpers
// ---------------------------------------------------------------------------
export function track(event: EventName, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
  window.fbq?.("trackCustom", event, params);
}

export const analytics = {
  pageView: (path: string) => track("page_view", { path }),
  vehicleView: (id: string, brand: string, model: string) =>
    track(EVENTS.vehicle_view, { id, brand, model }),
  vehicleInquire: (id: string, brand: string, model: string) =>
    track(EVENTS.vehicle_inquire, { id, brand, model }),
  ctaClick: (label: string, location?: string) =>
    track(EVENTS.cta_click, { label, location }),
  chatOpen: (source: string) => track(EVENTS.chat_open, { source }),
  contactSubmit: (source: string) => track(EVENTS.contact_submit, { source }),
};
