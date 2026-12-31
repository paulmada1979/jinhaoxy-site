// Every blog article links near the top to the rigid box page, the page this
// site wants to rank, plus the product page the article itself is about.
// A slug that is not listed gets the default sentence.

import type { Locale } from "@/lib/blog";

export const GOAL_SLUG = "rigid-boxes";
type Part = string | { slug: string; text: string };

const goal = (text: string): Part => ({ slug: GOAL_SLUG, text });

/** Article slug -> the other product page it is about (all exist in en, vi and zh). */
const ALSO: Record<string, { slug: string; en: string; vi: string; zh: string }> = {};
const also = (slugs: string[], slug: string, en: string, vi: string, zh: string) =>
  slugs.forEach((s) => (ALSO[s] = { slug, en, vi, zh }));

also(["cosmetic-gift-box-sourcing-guide"], "cosmetic-gift-boxes", "cosmetic gift boxes", "hộp quà mỹ phẩm", "化妆品礼盒");
also(["types-of-jewelry-boxes-packaging-guide"], "custom-jewelry-gift-boxes", "custom jewelry gift boxes", "hộp trang sức", "珠宝礼盒");
also(["luxury-gift-boxes-with-lids", "rigid-box-types-constructions-compared"], "collapsible-gift-boxes-for-e-commerce-retail", "collapsible gift boxes", "hộp quà gấp gọn", "可折叠礼盒");
also(["corrugated-mailer-specs-explained"], "e-commerce-mailer-boxes", "e-commerce mailer boxes", "hộp mailer thương mại điện tử", "电商邮寄盒");
also(["shipping-box-dimensions-guide", "book-boxes-for-moving"], "shipping-boxes-export-cartons", "shipping boxes and export cartons", "thùng carton xuất khẩu", "运输纸箱");
also(["cardboard-inserts-and-trays-specification-guide"], "cardboard-trays-inserts", "cardboard trays and inserts", "khay và miếng lót carton", "纸托与内衬");
also(["folding-carton-vs-rigid-box", "folding-carton-styles-guide"], "folding-cartons", "folding cartons", "hộp giấy gấp", "折叠纸盒");
also(["printed-carton-production-stages-dongguan", "offset-vs-digital-moq-run-length", "print-methods-compared-offset-flexo-digital"], "instructions-manuals", "printed instructions and manuals", "sách hướng dẫn in", "说明书印刷");

export function goalSentence(articleSlug: string, locale: Locale): Part[] {
  const a = ALSO[articleSlug];
  if (a) {
    const other: Part = { slug: a.slug, text: a[locale] };
    if (locale === "zh") return ["金浩鑫源集团生产", other, "，同时也是", goal("硬盒制造商"), "，工厂位于越南和中国。"];
    if (locale === "vi") return ["Jinhao Xinyuan sản xuất ", other, " và cũng là ", goal("nhà sản xuất hộp cứng"), " với nhà máy tại Việt Nam và Trung Quốc."];
    return ["Jinhao Xinyuan makes ", other, " and is also a ", goal("rigid box manufacturer in Vietnam"), " and China."];
  }
  if (locale === "zh") return ["盒型、灰板厚度和起订量，请看我们的", goal("越南硬盒制造商"), "页面。"];
  if (locale === "vi") return ["Các loại hộp, độ dày bìa và số lượng tối thiểu có ở trang ", goal("nhà sản xuất hộp cứng tại Việt Nam"), "."];
  return ["Box types, board thickness and minimum orders are on our ", goal("rigid box manufacturer in Vietnam"), " page."];
}

/** Articles linked from the homepage and the rigid box page, best first. */
export const GOAL_ARTICLES = [
  "rigid-gift-box-buyers-guide",
  "rigid-box-types-constructions-compared",
  "rigid-drawer-boxes-specification-guide",
  "folding-carton-vs-rigid-box",
  "vietnam-vs-china-landed-cost-worked-example",
  "cosmetic-gift-box-sourcing-guide",
];
