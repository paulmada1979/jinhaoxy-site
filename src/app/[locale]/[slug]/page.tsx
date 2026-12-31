import type { Locale } from "@/lib/blog";
import GoalSentence from "@/components/blog/GoalSentence";
import GuideLinks from "@/components/blog/GuideLinks";
import { GOAL_SLUG } from "@/lib/goal-links";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import PageRenderer, { type PageData } from "@/components/PageRenderer";
import ContactPage from "@/components/ContactPage";
import AboutPage from "@/components/AboutPage";
import CertificationsPage from "@/components/CertificationsPage";
import ShippingBoxesPage from "@/components/ShippingBoxesPage";
import MailerBoxesPage from "@/components/MailerBoxesPage";
import TraysPage from "@/components/TraysPage";
import ShelfReadyPage from "@/components/ShelfReadyPage";
import LuxuryRigidPage from "@/components/LuxuryRigidPage";
import CustomPrintedPage from "@/components/CustomPrintedPage";
import LargeGiftBoxesPage from "@/components/LargeGiftBoxesPage";
import JewelryBoxesPage from "@/components/JewelryBoxesPage";
import MagneticClosurePage from "@/components/MagneticClosurePage";
import CollapsiblePage from "@/components/CollapsiblePage";
import CosmeticPage from "@/components/CosmeticPage";
import InstructionsPage from "@/components/InstructionsPage";
import StickersLabelsPage from "@/components/StickersLabelsPage";
import PlasticBoxesPage from "@/components/PlasticBoxesPage";
import RetailPackingPage from "@/components/RetailPackingPage";
import ConsumerPackagingPage from "@/components/ConsumerPackagingPage";
import FoldingCartonsPage from "@/components/FoldingCartonsPage";
import VietnamXinyuanjiaPage from "@/components/VietnamXinyuanjiaPage";
import DongguanFactoryPage from "@/components/DongguanFactoryPage";
import type { Metadata } from "next";
import manifest from "@/content/manifest.json";
import { buildPageJsonLd, jsonLdString } from "@/lib/structured-data";

interface Manifest {
  en: { slug: string; title: string; blocks: number }[];
  vi: { slug: string; title: string; blocks: number }[];
  zh: { slug: string; title: string; blocks: number }[];
}

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of routing.locales) {
    for (const page of (manifest as Manifest)[locale] || []) {
      if (page.slug === "home") continue; // home is /[locale]/page.tsx
      params.push({ locale, slug: page.slug });
    }
  }
  return params;
}

async function loadPage(locale: string, slug: string): Promise<PageData | null> {
  try {
    const mod = await import(`@/content/${locale}/${slug}.json`);
    return mod.default as PageData;
  } catch {
    return null;
  }
}

const SITE_URL = "https://jinhaoxy.com";

function pathFor(locale: string, slug: string): string {
  const localePart = locale === "en" ? "" : `/${locale}`;
  if (slug === "home") return `${localePart}/`;
  return `${localePart}/${slug}/`;
}

// Skip text blocks that look like stamps/dates/headers — too short to be a meta description.
function isThinFragment(s: string): boolean {
  const lower = s.toLowerCase();
  if (s.length < 60) return true;
  if (/^(effective date|last updated|ngày có hiệu lực|cập nhật lần cuối|生效日期|最后更新)/i.test(lower)) {
    return true;
  }
  return false;
}

function extractDescription(page: PageData): string | null {
  // Walk text blocks and concat substantive prose until we have ~120-155 chars.
  // This avoids the "first text block was just a date" failure mode.
  // Cap is 155 to match the Google meta-description preview budget; all return
  // paths produce ≤155 chars (including the trailing ellipsis).
  const parts: string[] = [];
  let total = 0;
  for (const block of page.blocks) {
    if (block.type !== "text" || !block.text) continue;
    const cleaned = block.text.replace(/^[•\-*]\s*/, "").trim();
    if (!cleaned) continue;
    if (total === 0 && isThinFragment(cleaned)) continue; // keep walking past stamps
    parts.push(cleaned);
    total += cleaned.length + 1;
    if (total >= 120) break;
  }
  if (parts.length === 0) return null;
  const joined = parts.join(" ");
  if (joined.length <= 155) return joined;
  // Cut at a sentence boundary if possible
  const truncated = joined.slice(0, 152);
  const lastPeriod = truncated.lastIndexOf(".");
  if (lastPeriod > 100) return joined.slice(0, lastPeriod + 1);
  const lastSpace = truncated.lastIndexOf(" ");
  return joined.slice(0, lastSpace > 100 ? lastSpace : 152) + "…";
}

const FALLBACK_DESCRIPTION =
  "FSC® and ISO-certified packaging manufacturer. Corrugated boxes, folding cartons, rigid & gift boxes, labels and eco packaging. Vietnam & China factories.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const page = await loadPage(locale, slug);
  if (!page) return { title: "Not Found", robots: { index: false, follow: false } };

  // Per-page SEO overrides win over the auto-derived title/description.
  // This is how we rescue specific high-impression / low-CTR pages without
  // rewriting body copy — set page.seo.title and page.seo.description in
  // the content JSON.
  const metaTitle = page.seo?.title ?? page.title;
  const description = page.seo?.description ?? extractDescription(page) ?? FALLBACK_DESCRIPTION;
  const canonicalPath = pathFor(locale, slug);

  return {
    // Layout sets template "%s | Jinhao Xinyuan Group" — pass the bare title.
    title: metaTitle,
    description,
    alternates: {
      canonical: `${SITE_URL}${canonicalPath}`,
      languages: {
        en: `${SITE_URL}${pathFor("en", slug)}`,
        vi: `${SITE_URL}${pathFor("vi", slug)}`,
        zh: `${SITE_URL}${pathFor("zh", slug)}`,
        "x-default": `${SITE_URL}${pathFor("en", slug)}`,
      },
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonicalPath}`,
      title: metaTitle,
      description,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: "Jinhao Xinyuan Group",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: metaTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const page = await loadPage(locale, slug);
  if (!page) notFound();

  const jsonLd = await buildPageJsonLd(locale, slug, page);
  return (
    <>
      {jsonLd.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      {renderPage(slug, page)}
      {slug === GOAL_SLUG && <GuideLinks locale={locale as Locale} />}
      {RIGID_BOX_PRODUCTS.includes(slug) && (
        <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-10">
          <GoalSentence slug={slug} locale={locale as Locale} />
        </div>
      )}
    </>
  );
}

// Rigid box products whose own template has no link to the rigid box page.
const RIGID_BOX_PRODUCTS = ["custom-jewelry-gift-boxes", "cosmetic-gift-boxes"];

function renderPage(slug: string, page: PageData) {
  if (slug === "contact-us") return <ContactPage page={page} />;
  if (slug === "about-us") return <AboutPage />;
  if (slug === "certifications") return <CertificationsPage />;
  if (slug === "shipping-boxes-export-cartons") return <ShippingBoxesPage />;
  if (slug === "e-commerce-mailer-boxes") return <MailerBoxesPage />;
  if (slug === "cardboard-trays-inserts") return <TraysPage />;
  if (slug === "shelf-ready-packaging") return <ShelfReadyPage />;
  if (slug === "luxury-rigid-gift-boxes") return <LuxuryRigidPage />;
  if (slug === "custom-printed-gift-boxes") return <CustomPrintedPage />;
  if (slug === "large-gift-boxes") return <LargeGiftBoxesPage />;
  if (slug === "custom-jewelry-gift-boxes") return <JewelryBoxesPage />;
  if (slug === "magnetic-closure-gift-boxes") return <MagneticClosurePage />;
  if (slug === "collapsible-gift-boxes-for-e-commerce-retail") return <CollapsiblePage />;
  if (slug === "cosmetic-gift-boxes") return <CosmeticPage />;
  if (slug === "instructions-manuals") return <InstructionsPage />;
  if (slug === "stickers-labels") return <StickersLabelsPage />;
  if (slug === "artificial-boxes") return <PlasticBoxesPage />;
  if (slug === "retail-packing") return <RetailPackingPage />;
  if (slug === "consumer-packaging") return <ConsumerPackagingPage />;
  if (slug === "folding-cartons") return <FoldingCartonsPage />;
  if (slug === "vietnam-xinyuanjia") return <VietnamXinyuanjiaPage />;
  if (slug === "dongguan-xinyuan-printing-factory") return <DongguanFactoryPage />;
  return <PageRenderer page={page} />;
}
