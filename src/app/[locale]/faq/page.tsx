import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import FAQ, { type FAQItem } from "@/components/FAQ";
import { jsonLdString } from "@/lib/structured-data";

// Dedicated FAQ page. The answers are the same Q&A shown on the homepage
// (src/content/<locale>/home.json `faqs`), so there is one source to correct:
// fix a fact there and both pages change.

const SITE_URL = "https://jinhaoxy.com";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const COPY: Record<string, { title: string; description: string; h1: string }> = {
  en: {
    title: "Custom Packaging FAQ: Factories, MOQ, Lead Times",
    description:
      "Buyer questions answered: factories in China and Vietnam, certifications, MOQ, samples, printing and finishing, lead times, trade terms and shipping.",
    h1: "Custom Packaging FAQ",
  },
  vi: {
    title: "Câu hỏi thường gặp về bao bì: nhà máy, MOQ, thời gian",
    description:
      "Giải đáp cho người mua: nhà máy tại Trung Quốc và Việt Nam, chứng nhận, MOQ, mẫu, in ấn và gia công bề mặt, thời gian sản xuất, điều kiện thương mại và vận chuyển.",
    h1: "Câu hỏi thường gặp về bao bì",
  },
  zh: {
    title: "包装定制常见问题：工厂、起订量、交期与打样 | 金昊新源",
    description:
      "采购常见问题解答：中国与越南工厂、认证、起订量、打样、印刷与表面工艺、生产交期、贸易条款与运输。",
    h1: "包装定制常见问题",
  },
};

function pathFor(locale: string): string {
  return locale === "en" ? "/faq/" : `/${locale}/faq/`;
}

async function loadFaqs(locale: string): Promise<FAQItem[]> {
  const mod = await import(`@/content/${locale}/home.json`);
  return ((mod.default as { faqs?: FAQItem[] }).faqs ?? []).filter((f) => f.q && f.a);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const c = COPY[locale] ?? COPY.en;
  const url = `${SITE_URL}${pathFor(locale)}`;
  return {
    title: c.title,
    description: c.description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}${pathFor("en")}`,
        vi: `${SITE_URL}${pathFor("vi")}`,
        zh: `${SITE_URL}${pathFor("zh")}`,
        "x-default": `${SITE_URL}${pathFor("en")}`,
      },
    },
    openGraph: {
      type: "website",
      url,
      title: c.title,
      description: c.description,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: "Jinhao Xinyuan Group",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: c.title }],
    },
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const faqs = await loadFaqs(locale);
  if (faqs.length === 0) notFound();
  const c = COPY[locale] ?? COPY.en;
  const url = `${SITE_URL}${pathFor(locale)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        inLanguage: locale,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Jinhao Xinyuan Group",
            item: `${SITE_URL}${locale === "en" ? "/" : `/${locale}/`}`,
          },
          { "@type": "ListItem", position: 2, name: c.h1, item: url },
        ],
      },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <h1 className="sr-only">{c.h1}</h1>
      <FAQ items={faqs} heading={c.h1} />
    </main>
  );
}
