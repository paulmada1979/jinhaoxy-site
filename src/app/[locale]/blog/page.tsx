import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { breadcrumbList, homeUrl, jsonLdString } from "@/lib/structured-data";
import { getArticleData, getArticlesForLocale, type Locale } from "@/lib/blog";

const SITE_URL = "https://jinhaoxy.com";
const SITE_NAME = "Jinhao Xinyuan Group";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const localePath = locale === "en" ? "/blog/" : `/${locale}/blog/`;

  const description =
    locale === "vi"
      ? "Hướng dẫn người mua, thông tin nhà cung cấp, phân tích thuế quan và bản tin ngành bao bì cho thương hiệu nhập khẩu từ Việt Nam — bởi Jinhao Xinyuan Group."
      : locale === "zh"
        ? "金昊新源集团提供包装采购指南、供应商情报、关税分析和行业简报——为从越南采购包装的全球品牌提供决策支持。"
        : "Buyer's guides, supplier intelligence, tariff analysis, and packaging industry briefs from Jinhao Xinyuan Group — for brands importing packaging from Vietnam.";

  const title =
    locale === "vi"
      ? "Blog — Hướng dẫn người mua bao bì | Jinhao Xinyuan"
      : locale === "zh"
        ? "博客 — 采购指南与行业简报 | 金浩鑫源集团"
        : "Blog — Packaging Industry Insights | Jinhao Xinyuan";

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${localePath}`,
      languages: {
        en: `${SITE_URL}/blog/`,
        vi: `${SITE_URL}/vi/blog/`,
        zh: `${SITE_URL}/zh/blog/`,
        "x-default": `${SITE_URL}/blog/`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${localePath}`,
      title: `Blog | ${SITE_NAME}`,
      description,
      locale: locale === "en" ? "en_US" : locale === "vi" ? "vi_VN" : "zh_CN",
      siteName: SITE_NAME,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
  };
}

export default async function BlogIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const prefix = locale === "en" ? "" : `/${locale}`;
  const articles = getArticlesForLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "nav" });
  const crumbs = breadcrumbList([
    [t("home"), homeUrl(locale)],
    [t("blog"), `${homeUrl(locale)}blog/`],
  ]);

  const eyebrow =
    locale === "vi" ? "Thông tin chuyên sâu" : locale === "zh" ? "洞察" : "Insights";
  const heading =
    locale === "vi"
      ? "Hướng dẫn người mua bao bì & thông tin nhà cung cấp"
      : locale === "zh"
        ? "包装采购指南与供应商情报"
        : "Packaging buyer's guides & supplier intelligence";
  const sub =
    locale === "vi"
      ? "Phân tích thuế quan, tiêu chuẩn chứng nhận, sách hướng dẫn tìm nguồn cung và bản tin ngành cho đội ngũ mua hàng đang ra quyết định bao bì thực tế."
      : locale === "zh"
        ? "关税计算、认证标准、采购手册与行业简报，面向真正在做包装采购决策的团队。"
        : "Tariff math, certification standards, sourcing playbooks, and industry briefs for procurement teams making real packaging decisions.";
  const readLabel =
    locale === "vi" ? "Đọc bài viết" : locale === "zh" ? "阅读文章" : "Read article";
  const readSuffix =
    locale === "vi" ? "phút đọc" : locale === "zh" ? "分钟阅读" : "min read";
  const dateLocale =
    locale === "vi" ? "vi-VN" : locale === "zh" ? "zh-CN" : "en-US";

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0d2340] to-[#1a3659] text-white">
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-20">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-orange-400 mb-4">
            {eyebrow}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            {heading}
          </h1>
          <p className="text-base md:text-lg text-gray-300 max-w-2xl leading-relaxed">
            {sub}
          </p>
        </div>
      </section>

      {/* Article list */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {articles.map((entry) => {
              // Prefer per-locale title/description/coverAlt (translated)
              // over the EN meta. TSX cornerstone articles only have EN
              // content, so they fall back to entry.meta automatically.
              const localeData =
                entry.kind === "json"
                  ? getArticleData(entry, locale as Locale)
                  : null;
              const article = {
                ...entry.meta,
                title: localeData?.title ?? entry.meta.title,
                description: localeData?.description ?? entry.meta.description,
                coverAlt: localeData?.coverAlt ?? entry.meta.coverAlt,
              };
              const date = new Date(article.publishedAt).toLocaleDateString(
                dateLocale,
                { year: "numeric", month: "long", day: "numeric" },
              );
              return (
                <Link
                  key={article.slug}
                  href={`${prefix}/blog/${article.slug}/`}
                  className="group block rounded-2xl overflow-hidden border border-gray-200 hover:border-orange-300 hover:shadow-xl transition-all"
                >
                  <div className="relative aspect-[16/9] bg-gray-100 overflow-hidden">
                    <Image
                      src={article.coverImage}
                      alt={article.coverAlt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                      <time dateTime={article.publishedAt}>{date}</time>
                      <span>·</span>
                      <span>
                        {article.readingMin} {readSuffix}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 leading-tight group-hover:text-orange-600 transition-colors">
                      {article.title}
                    </h2>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">
                      {article.description}
                    </p>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 group-hover:gap-2 transition-all">
                      {readLabel}
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
