// Regenerates src/content/page-lastmod.json: the last git commit date of each
// static page's source (content JSON + dedicated component), per locale.
// The sitemap uses it as <lastmod> when the build runs on a shallow clone
// (Vercel), where git history is incomplete. See src/lib/page-lastmod.ts.
//
// Run on a full clone after page changes:  npm run lastmod

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const LOCALES = ["en", "vi", "zh"];

const shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], { cwd: ROOT, encoding: "utf-8" }).trim();
if (shallow === "true") {
  console.error("Shallow clone: git dates would be wrong. Run this on a full clone.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/manifest.json"), "utf-8"));

const componentMap = { home: "src/components/HomePage.tsx" };
const routeSrc = fs.readFileSync(path.join(ROOT, "src/app/[locale]/[slug]/page.tsx"), "utf-8");
const imports = {};
for (const m of routeSrc.matchAll(/import\s+(\w+)\s+from\s+"@\/components\/(\w+)"/g)) {
  imports[m[1]] = `src/components/${m[2]}.tsx`;
}
for (const line of routeSrc.split("\n")) {
  const comp = line.match(/return\s+<(\w+)/);
  if (!comp || !line.includes("slug ===")) continue;
  const file = imports[comp[1]];
  if (!file) continue;
  for (const s of line.matchAll(/slug === "([^"]+)"/g)) componentMap[s[1]] = file;
}

const out = {};
for (const locale of LOCALES) {
  for (const { slug } of manifest[locale] || []) {
    const files = [`src/content/${locale}/${slug}.json`];
    if (componentMap[slug]) files.push(componentMap[slug]);
    const existing = files.filter((f) => fs.existsSync(path.join(ROOT, f)));
    if (existing.length === 0) continue;
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...existing], {
      cwd: ROOT,
      encoding: "utf-8",
    }).trim();
    if (iso) out[`${locale}/${slug}`] = iso;
  }
}

const target = path.join(ROOT, "src/content/page-lastmod.json");
fs.writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${Object.keys(out).length} page dates to ${path.relative(ROOT, target)}`);
