import type { Locale } from "@/lib/blog";
import GuideLinks from "@/components/blog/GuideLinks";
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

/** Title and description per language; both used to be English everywhere. */
const META: Record<string, { title: string; description: string }> = {
  en: {
    title: "FSC Certified Packaging Manufacturer in Vietnam & China",
    description:
      "FSC® and ISO 9001 certified. Corrugated, folding cartons, rigid gift boxes and labels from Bắc Ninh, Vietnam (30,000 m²) and Dongguan, China (20,000 m²).",
  },
  vi: {
    title: "Nhà sản xuất bao bì cao cấp tại Việt Nam | Jinhao",
    description:
      "Nhà sản xuất bao bì đạt chứng nhận FSC® và ISO: thùng carton, hộp gấp, hộp cứng, nhãn và bao bì sinh thái. Nhà máy tại Việt Nam và Trung Quốc.",
  },
  zh: {
    title: "越南高端包装制造商 | FSC® & ISO 认证 | 金昊新源",
    description:
      "FSC® 与 ISO 认证包装制造商：瓦楞盒、折叠彩盒、精装礼盒、标签与环保包装。越南与中国双工厂，支持定制规格与小批量。",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const localePath = locale === "en" ? "/" : `/${locale}/`;

  const { title, description } = META[locale] ?? META.en;

  return {
    // `absolute` opts out of the layout's "%s | Jinhao Xinyuan Group" template
    // so the homepage title doesn't double the brand name.
    title: { absolute: title },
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
      title,
      description,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: SITE_NAME,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title,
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
      <GuideLinks locale={locale as Locale} />
    </>
  );
}
