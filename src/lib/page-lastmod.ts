// Build-time "last modified" dates for the static (non-blog) pages, used as
// <lastmod> in the sitemap.
//
// A page's date is the date of the last git commit that touched its source:
//   - its content JSON (src/content/<locale>/<slug>.json), and
//   - the dedicated component that renders it, if any (e.g. AboutPage.tsx),
//     read from the slug -> component mapping in src/app/[locale]/[slug]/page.tsx.
//
// Vercel builds from a shallow clone, where the oldest fetched commit looks like
// it touched every file. Commits at the shallow boundary are therefore ignored,
// and the committed snapshot src/content/page-lastmod.json (regenerate with
// `npm run lastmod` on a full clone) fills in. The newer of the two wins.
// Never stamps the build time: a page with no known date gets no lastmod.
//
// All file IO and git calls happen at build/SSG time only.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import snapshot from "@/content/page-lastmod.json";

// turbopackIgnore: these reads are build-time only; without it the whole
// project gets traced into the sitemap route.
const ROOT = /*turbopackIgnore: true*/ process.cwd();

function rel(...parts: string[]): string {
  return path.posix.join(...parts);
}

let componentMapCache: Record<string, string> | null = null;

// slug -> component source path, parsed from the [slug] route's renderPage().
function componentMap(): Record<string, string> {
  if (componentMapCache) return componentMapCache;
  const map: Record<string, string> = { home: "src/components/HomePage.tsx" };
  try {
    const src = fs.readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, "src/app/[locale]/[slug]/page.tsx"), "utf-8");
    const imports: Record<string, string> = {};
    for (const m of src.matchAll(/import\s+(\w+)\s+from\s+"@\/components\/(\w+)"/g)) {
      imports[m[1]] = `src/components/${m[2]}.tsx`;
    }
    for (const line of src.split("\n")) {
      const comp = line.match(/return\s+<(\w+)/);
      if (!comp || !line.includes("slug ===")) continue;
      const file = imports[comp[1]];
      if (!file) continue;
      for (const s of line.matchAll(/slug === "([^"]+)"/g)) map[s[1]] = file;
    }
  } catch {
    // Source not readable: fall back to content JSON only.
  }
  componentMapCache = map;
  return map;
}

export function pageSourceFiles(locale: string, slug: string): string[] {
  const files = [rel("src/content", locale, `${slug}.json`)];
  const comp = componentMap()[slug];
  if (comp) files.push(comp);
  return files.filter((f) => fs.existsSync(path.join(/*turbopackIgnore: true*/ ROOT, f)));
}

let shallowCache: Set<string> | null = null;

function shallowBoundary(): Set<string> {
  if (shallowCache) return shallowCache;
  shallowCache = new Set();
  try {
    const p = execFileSync("git", ["rev-parse", "--git-path", "shallow"], {
      cwd: ROOT,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const file = path.resolve(/*turbopackIgnore: true*/ ROOT, p);
    if (fs.existsSync(file)) {
      for (const h of fs.readFileSync(file, "utf-8").split(/\s+/)) if (h) shallowCache.add(h);
    }
  } catch {
    // Not a git checkout.
  }
  return shallowCache;
}

function gitLastCommit(files: string[]): Date | null {
  if (files.length === 0) return null;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%H %cI", "--", ...files], {
      cwd: ROOT,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (!out) return null;
    const [hash, iso] = out.split(" ");
    if (shallowBoundary().has(hash)) return null;
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
}

export function pageLastModified(locale: string, slug: string): Date | undefined {
  const fromGit = gitLastCommit(pageSourceFiles(locale, slug));
  const snap = (snapshot as Record<string, string>)[`${locale}/${slug}`];
  const fromSnap = snap ? new Date(snap) : null;
  const candidates = [fromGit, fromSnap].filter(
    (d): d is Date => d !== null && !isNaN(d.getTime()),
  );
  if (candidates.length === 0) return undefined;
  return candidates.reduce((a, b) => (a > b ? a : b));
}
