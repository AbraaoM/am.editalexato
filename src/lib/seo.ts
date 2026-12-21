import { APOSTILAS } from "../data/catalog.ts";
import { SITE_URL, absoluteUrl } from "../config/launch.ts";

/** Páginas públicas que entram no sitemap. /interno, /login e /api ficam de fora. */
export function sitemapPaths(): string[] {
  return ["/", ...APOSTILAS.map((a) => `/apostila/${a.slug}`), "/termos", "/privacidade"];
}

export function sitemapXml(): string {
  const urls = sitemapPaths()
    .map((p) => `  <url><loc>${escapeXml(absoluteUrl(p))}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /interno",
    "Disallow: /login",
    "Disallow: /api/",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
