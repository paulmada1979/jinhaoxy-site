import Link from "next/link";
import type { Locale } from "@/lib/blog";
import { goalSentence } from "@/lib/goal-links";

/** One sentence with links to the product pages an article supports. */
export default function GoalSentence({ slug, locale }: { slug: string; locale: Locale }) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return (
    <p className="text-gray-700 leading-relaxed mb-6">
      {goalSentence(slug, locale).map((part, i) =>
        typeof part === "string" ? (
          part
        ) : (
          <Link
            key={i}
            href={`${prefix}/${part.slug}/`}
            className="text-orange-600 underline hover:text-orange-700 font-medium"
          >
            {part.text}
          </Link>
        ),
      )}
    </p>
  );
}
