import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "8kLBaDrLaG_0tE4TIKg1TE0WfQXLUctCjLfIwI9-YTM" },
      { title: "Nortax Global — Global Auto Logistics & Exports" },
      { name: "description", content: "One platform for luxury vehicles, global auto exports, door-to-door shipping, flight & hotel bookings — with live ✈️ and 📦 tracking." },
      { property: "og:url", content: "https://nortaxflow.com/" },
      { property: "og:title", content: "Nortax Global — Global Auto Logistics & Exports" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Nortax Global — Global Auto Logistics & Exports" },
      { property: "og:description", content: "One platform for luxury vehicles, global auto exports, door-to-door shipping, flight & hotel bookings — with live ✈️ and 📦 tracking." },
      { name: "twitter:description", content: "One platform for luxury vehicles, global auto exports, door-to-door shipping, flight & hotel bookings — with live ✈️ and 📦 tracking." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d707c5fa-b7fe-4a26-acd6-2b08ea461319/id-preview-0d010fac--46a47081-6885-4824-94bd-60858efefd2b.lovable.app-1779205745490.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d707c5fa-b7fe-4a26-acd6-2b08ea461319/id-preview-0d010fac--46a47081-6885-4824-94bd-60858efefd2b.lovable.app-1779205745490.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Analytics: no-op until IDs are configured in src/lib/analytics.ts
  if (typeof window !== "undefined") {
    import("@/lib/analytics").then((m) => m.initAnalytics()).catch(() => {});
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
