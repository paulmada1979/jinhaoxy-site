import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Inter } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import { getAllArticles } from "@/lib/blog";
import Footer from "@/components/Footer";
import PostHogProvider from "@/components/PostHogProvider";
import "../globals.css";

const inter = Inter({ subsets: ["latin"] });

// Message namespaces used by client components (Header, FAQ, ContactForm).
// Add a namespace here if a new "use client" component calls useTranslations.
const CLIENT_MESSAGE_NAMESPACES = ["nav", "topbar", "megamenu", "faq", "contactForm"] as const;

const SITE_URL = "https://jinhaoxy.com";
const SITE_NAME = "Jinhao Xinyuan Group";
const DEFAULT_TITLE = "Jinhao Xinyuan Group — Premium Packaging Manufacturer";
const DEFAULT_DESC =
  "FSC® and ISO-certified packaging manufacturer. Corrugated boxes, folding cartons, rigid & gift boxes, labels and eco packaging. Vietnam & China factories.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s",
  },
  description: DEFAULT_DESC,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  keywords: [
    "packaging manufacturer",
    "FSC certified",
    "ISO 9001",
    "corrugated boxes",
    "folding cartons",
    "rigid gift boxes",
    "Vietnam packaging",
    "China packaging",
    "export cartons",
    "OEM packaging",
  ],
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    url: SITE_URL,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  // Only ship the namespaces that client components ("use client") read.
  // Server components get the full catalog via getTranslations/useTranslations
  // on the server; serialising all ~140 KB into every page's RSC payload made
  // the HTML ~300 KB and cost main-thread time on mobile.
  const clientMessages = Object.fromEntries(
    CLIENT_MESSAGE_NAMESPACES.filter((ns) => ns in messages).map((ns) => [ns, messages[ns]]),
  );

  // Which locales each blog article exists in, so the header language
  // switcher never links to a /vi/ or /zh/ article that doesn't exist (404).
  const blogLocales: Record<string, string[]> = Object.fromEntries(
    getAllArticles().map((a) => [a.meta.slug, [...a.availableLocales]]),
  );

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ["XinYuan", "Jinhao Xinyuan", "新缘佳"],
    url: SITE_URL,
    logo: `${SITE_URL}/logo.webp`,
    email: "info@jinhaoxy.com",
    description: DEFAULT_DESC,
    address: [
      {
        "@type": "PostalAddress",
        addressLocality: "Bac Ninh",
        addressRegion: "Bac Ninh",
        addressCountry: "VN",
      },
      {
        "@type": "PostalAddress",
        addressLocality: "Dongguan",
        addressRegion: "Guangdong",
        addressCountry: "CN",
      },
    ],
    sameAs: [
      "https://jinhaoxypackaging.en.alibaba.com/",
      "https://www.facebook.com/jinhaoxy/",
      "https://www.youtube.com/@XinyuanjiaVietnamPackaging",
      "https://www.linkedin.com/company/jinhaoxinyuan/",
      "https://www.instagram.com/jinhaoxinyuan/",
    ],
  };

  return (
    <html lang={locale} className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <PostHogProvider>
          <NextIntlClientProvider messages={clientMessages}>
            <Header blogLocales={blogLocales} />
            <main className="flex-1">{children}</main>
            <Footer />
          </NextIntlClientProvider>
        </PostHogProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="90IQaAy5Zroo9hFcpVbL8A"
          strategy="lazyOnload"
        />
        {/*
          Apollo.io website-visitor tracking (B2B de-anonymization → company-level).
          appId is a PUBLIC client-side identifier (same class as the Ahrefs
          data-key hardcoded above), so it's baked in here — the pixel goes live on
          deploy with no env step. NEXT_PUBLIC_APOLLO_APP_ID can override the default
          (e.g. to swap accounts or disable by setting it empty) without a code change.
          Source: Apollo → Website Visitors → install tracking code.
        */}
        {(process.env.NEXT_PUBLIC_APOLLO_APP_ID ?? "69e751b0fe4cf7001de2638c") && (
          <Script id="apollo-website-tracker" strategy="lazyOnload">
            {`function initApollo(){var n=Math.random().toString(36).substring(7),o=document.createElement("script");o.src="https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache="+n,o.async=!0,o.defer=!0,o.onload=function(){window.trackingFunctions.onLoad({appId:"${process.env.NEXT_PUBLIC_APOLLO_APP_ID ?? "69e751b0fe4cf7001de2638c"}"})},document.head.appendChild(o)}initApollo();`}
          </Script>
        )}
      </body>
    </html>
  );
}
