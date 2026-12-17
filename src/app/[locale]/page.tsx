import HomePage from "@/components/HomePage";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import type { PageData } from "@/components/PageRenderer";
import type { Metadata } from "next";
import { jsonLdString } from "@/lib/structured-data";

const SITE_URL = "https://jinhaoxy.com";
const SITE_NAME = "Jinhao Xinyuan Group";

// The middleware matcher skips any path containing a dot (/llms.txt, /foo.xml),
// so such requests reach this route with locale = "foo.xml". Only the real
// locales from generateStaticParams (in the layout) exist; anything else 404s
// instead of crashing on the dynamic content import below.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const localePath = locale === "en" ? "/" : `/${locale}/`;

  const description =
    "FSC® and ISO-certified packaging manufacturer. Corrugated boxes, folding cartons, rigid & gift boxes, labels and eco packaging. Vietnam & China factories.";

  return {
    // `absolute` opts out of the layout's "%s | Jinhao Xinyuan Group" template
    // so the homepage title doesn't double the brand name.
    title: { absolute: `${SITE_NAME} — Premium Packaging Manufacturer` },
    description,
    alternates: {
      canonical: `${SITE_URL}${localePath}`,
      languages: {
        en: `${SITE_URL}/`,
        vi: `${SITE_URL}/vi/`,
        zh: `${SITE_URL}/zh/`,
        "x-default": `${SITE_URL}/`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${localePath}`,
      title: `${SITE_NAME} — Premium Packaging Manufacturer`,
      description,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: SITE_NAME,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} — Premium Packaging Manufacturer`,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const mod = await import(`@/content/${locale}/home.json`);
  const page = mod.default as PageData;
  // WebSite node. No SearchAction: the site has no search URL.
  // publisher -> the Organization emitted by the locale layout (same @id).
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: locale,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(websiteSchema) }}
      />
      <HomePage page={page} />
    </>
  );
}
