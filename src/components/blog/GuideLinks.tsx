import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getArticle, getArticleData, type Locale } from "@/lib/blog";
import { GOAL_ARTICLES } from "@/lib/goal-links";

const HEADING: Record<Locale, string> = {
  en: "Guides for rigid box buyers",
  vi: "Hướng dẫn cho người mua hộp cứng",
  zh: "硬盒采购指南",
};

/** Links from a page to the articles that support the rigid box page. */
export default function GuideLinks({ locale }: { locale: Locale }) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  const items = GOAL_ARTICLES.flatMap((slug) => {
    const entry = getArticle(slug);
    const data = entry && getArticleData(entry, locale);
    return data ? [{ slug, title: data.title }] : [];
  });
  if (!items.length) return null;
  return (
    <section className="py-12 md:py-16 bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">{HEADING[locale]}</h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((a) => (
            <li key={a.slug}>
              <Link
                href={`${prefix}/blog/${a.slug}/`}
                className="group flex h-full items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white hover:border-orange-300 px-4 py-3 transition-colors"
              >
                <span className="font-medium text-gray-900 group-hover:text-orange-600">{a.title}</span>
                <ArrowRight size={16} className="text-orange-500 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
