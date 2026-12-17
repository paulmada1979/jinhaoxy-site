"use client";

// PostHog analytics for the Next.js App Router.
//
// posthog-js is loaded lazily (see src/lib/posthog-client.ts): after the
// window `load` event and the next idle period, so it never competes with the
// hero image or hydration on mobile. Env vars are documented there. With no
// token this renders children only and loads nothing.

import { useEffect, useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { loadPostHog, posthogEnabled } from "@/lib/posthog-client";

function whenIdleAfterLoad(cb: () => void): () => void {
  let cancelled = false;
  let idleId: number | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    if (cancelled) return;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => !cancelled && cb(), { timeout: 4000 });
    } else {
      timeoutId = setTimeout(() => !cancelled && cb(), 1500);
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if (idleId !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  };
}

function PageviewTracker({ ready }: { ready: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!ready || !pathname) return;
    const search = searchParams?.toString();
    const url = search ? `${pathname}?${search}` : pathname;
    loadPostHog().then((ph) => ph?.capture("$pageview", { $current_url: url }));
  }, [ready, pathname, searchParams]);

  return null;
}

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!posthogEnabled) return;
    return whenIdleAfterLoad(() => {
      loadPostHog().then((ph) => {
        if (ph) setReady(true);
      });
    });
  }, []);

  if (!posthogEnabled) return <>{children}</>;

  return (
    <>
      <Suspense fallback={null}>
        <PageviewTracker ready={ready} />
      </Suspense>
      {children}
    </>
  );
}
