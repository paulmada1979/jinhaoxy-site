import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { jsonLdString } from "@/lib/structured-data";
import type { Metadata } from "next";
import {
  getAllArticles,
  getArticle,
  getArticleData,
  type Locale,
} from "@/lib/blog";
import BlogArticleRenderer from "@/components/blog/BlogArticleRenderer";

const SITE_URL = "https://jinhaoxy.com";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const entry of getAllArticles()) {
    for (const locale of entry.availableLocales) {
      params.push({ locale, slug: entry.meta.slug });
    }
  }
  return params;
}

function pathFor(locale: string, slug: string): string {
  const localePart = locale === "en" ? "" : `/${locale}`;
  return `${localePart}/blog/${slug}/`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const entry = getArticle(slug);
  if (!entry || !entry.availableLocales.includes(locale as Locale)) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }

  // For JSON articles, prefer the per-locale title/description (translated)
  // over the EN meta.
  const localeData =
    entry.kind === "json" ? getArticleData(entry, locale as Locale) : null;
  // The full, verbose title/description (used for OG/Twitter social shares
  // and the visible <h1>). Articles often carry a long-form descriptive title
  // here for on-page SEO + reader clarity.
  const articleTitle = localeData?.title ?? entry.meta.title;
  const articleDescription =
    localeData?.description ?? entry.meta.description;
  // Optional `seo.title` / `seo.description` overrides — used ONLY for the
  // HTML <title> and <meta name="description"> tags, which Google truncates
  // to ~60 chars / ~155 chars in SERP. Falls back to the verbose
  // article-level title/description when no override is set.
  const metaTitle = localeData?.seo?.title ?? articleTitle;
  const metaDescription = localeData?.seo?.description ?? articleDescription;
  const updatedAt = localeData?.updatedAt ?? entry.meta.updatedAt;
  const publishedAt = localeData?.publishedAt ?? entry.meta.publishedAt;
  const coverImage = entry.meta.coverImage;
  const coverAlt = localeData?.coverAlt ?? entry.meta.coverAlt;

  const canonicalPath = pathFor(locale, slug);

  // Only emit hreflang alternates for locales the article is actually
  // available in. This keeps Google from indexing English fallback content
  // under non-English URLs.
  const languages: Record<string, string> = {
    "x-default": `${SITE_URL}${pathFor("en", slug)}`,
  };
  for (const l of entry.availableLocales) {
    languages[l] = `${SITE_URL}${pathFor(l, slug)}`;
  }

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: `${SITE_URL}${canonicalPath}`,
      languages,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonicalPath}`,
      title: articleTitle,
      description: articleDescription,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: "Jinhao Xinyuan Group",
      publishedTime: publishedAt,
      modifiedTime: updatedAt,
      authors: [entry.meta.author],
      images: [{ url: coverImage, width: 1600, height: 900, alt: coverAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: articleTitle,
      description: articleDescription,
      images: [coverImage],
    },
  };
}

export default async function BlogArticle({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const entry = getArticle(slug);
  if (!entry || !entry.availableLocales.includes(locale as Locale)) {
    notFound();
  }

  // BreadcrumbList: Home > Blog > Article, absolute URLs in the canonical
  // pattern (en unprefixed, vi/zh prefixed, trailing slash). Labels are the
  // nav strings the header already shows.
  const t = await getTranslations({ locale, namespace: "nav" });
  const localePart = locale === "en" ? "" : `/${locale}`;
  const breadcrumbFor = (title: string) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("home"), item: `${SITE_URL}${localePart}/` },
      { "@type": "ListItem", position: 2, name: t("blog"), item: `${SITE_URL}${localePart}/blog/` },
      { "@type": "ListItem", position: 3, name: title, item: `${SITE_URL}${pathFor(locale, slug)}` },
    ],
  });
  const breadcrumbScript = (title: string) => (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbFor(title)) }}
    />
  );

  if (entry.kind === "tsx") {
    const Component = entry.Component;
    return (
      <>
        {breadcrumbScript(entry.meta.title)}
        <Component />
      </>
    );
  }

  const data = getArticleData(entry, locale as Locale);
  if (!data) notFound();
  // Drop "related" blog links whose target is a draft or not built for this
  // locale; linking to them produced a live 404 (folding-carton-styles-guide).
  const related = data.related?.filter(
    (r) =>
      r.kind === "page" ||
      Boolean(getArticle(r.slug)?.availableLocales.includes(locale as Locale)),
  );
  return (
    <>
      {breadcrumbScript(data.title)}
      <BlogArticleRenderer article={{ ...data, related }} locale={locale as Locale} />
    </>
  );
}
