import { ANPD_CARGOS } from "../config/anpd.ts";
import { SITE_URL, absoluteUrl } from "../config/launch.ts";

/** Páginas públicas que entram no sitemap. /interno, /login, /painel e /api ficam de fora. */
export function sitemapPaths(): string[] {
  return ["/", "/concurso-anpd-2026", ...ANPD_CARGOS.map((c) => c.rota), "/termos", "/privacidade"];
}

/** Data da última alteração relevante das páginas públicas (AAAA-MM-DD). */
export const SITEMAP_LASTMOD = "2026-12-29";

export function sitemapXml(): string {
  const urls = sitemapPaths()
    .map((p) => `  <url><loc>${escapeXml(absoluteUrl(p))}</loc><lastmod>${SITEMAP_LASTMOD}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /interno",
    "Disallow: /login",
    "Disallow: /painel",
    "Disallow: /api",
    "Disallow: /api/",
    "Disallow: /api/painel-kpis",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
