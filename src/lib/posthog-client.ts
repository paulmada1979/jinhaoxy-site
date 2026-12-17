"use client";

// Lazy PostHog loader. posthog-js is ~190 KB of JS; importing it statically put
// it on the critical path of every page (hurting mobile TBT / LCP). It is now
// fetched with a dynamic import only after the page has loaded and gone idle.
//
// Required env vars (Vercel -> Production + Preview):
//   NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN  - phc_... token from PostHog Project Settings
//   NEXT_PUBLIC_POSTHOG_HOST           - https://us.i.posthog.com (or eu)
// (Legacy NEXT_PUBLIC_POSTHOG_KEY is accepted as a fallback.)
// If the token is missing everything here no-ops cleanly.

import type { PostHog } from "posthog-js";

const POSTHOG_TOKEN =
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  process.env.NEXT_PUBLIC_POSTHOG_KEY;
const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

let loading: Promise<PostHog | null> | null = null;
let instance: PostHog | null = null;

export const posthogEnabled = Boolean(POSTHOG_TOKEN);

/** The PostHog client if it has finished loading, else null. */
export function getPostHog(): PostHog | null {
  return instance;
}

/** Load + init PostHog once (dynamic import). Resolves null when disabled. */
export function loadPostHog(): Promise<PostHog | null> {
  if (typeof window === "undefined" || !POSTHOG_TOKEN) return Promise.resolve(null);
  if (loading) return loading;
  loading = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(POSTHOG_TOKEN, {
        api_host: POSTHOG_HOST,
        // Pin to 2026-01-30 default semantics so PostHog's evolving config
        // defaults don't silently shift behavior on us. See:
        // https://posthog.com/docs/libraries/js/config#defaults
        defaults: "2026-01-30",
        // Pageviews are captured by PostHogProvider so App Router route
        // changes (including search-param changes) get tracked correctly.
        capture_pageview: false,
        respect_dnt: true,
        loaded: (ph) => {
          if (process.env.NODE_ENV !== "production") {
            ph.opt_out_capturing(); // Don't pollute prod stats from dev sessions
          }
        },
      });
      instance = posthog;
      return posthog;
    })
    .catch(() => null);
  return loading;
}
