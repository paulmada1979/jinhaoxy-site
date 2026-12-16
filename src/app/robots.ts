import type { MetadataRoute } from "next";

const SITE_URL = "https://jinhaoxy.com";

/**
 * AI crawlers are named explicitly so answer engines (ChatGPT, Claude,
 * Perplexity, Gemini) can quote the site, and so a future tightening of `*`
 * cannot lock them out. A bot with its own group ignores the `*` group, so
 * every named group repeats the same disallow list.
 */
const DISALLOW = ["/api/"];

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "anthropic-ai",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "GoogleOther",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
