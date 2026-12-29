import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";
import { SITE_URL } from "@/config/launch";
import { googleSiteVerification } from "@/config/seo";
import { TrackingProvider } from "@/components/tracking-provider";
import { CookieConsentBanner } from "@/components/cookie-consent";

const APP_NAME = "EditalExato";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content: "Material feito na medida do seu edital.",
      },
      { name: "theme-color", content: "#F5F2EB" },
      { property: "og:locale", content: "pt_BR" },
      // Search Console: meta emitida só quando NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION estiver preenchida.
      ...(googleSiteVerification()
        ? [{ name: "google-site-verification", content: googleSiteVerification() }]
        : []),
    ],
    links: [
      // URL base do site (SITE_URL em src/config/launch.ts), usada como referência pelos buscadores.
      { rel: "sitemap", type: "application/xml", href: `${SITE_URL}/sitemap.xml` },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  notFoundComponent: () => (
    <main className="mx-auto w-full max-w-3xl px-5 py-16">
      <h1 className="text-3xl font-bold uppercase">Página não encontrada</h1>
      <p className="mt-4">O endereço pode ter mudado ou não existe.</p>
      <div className="mt-6 flex flex-wrap gap-4 font-bold underline">
        <Link to="/">Ir para o início</Link>
        <Link to="/concurso-anpd-2026">Ver resumo do concurso ANPD 2026</Link>
      </div>
    </main>
  ),
  component: () => (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-paper text-ink antialiased">
        <PreviewHostBridge />
        <TrackingProvider />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <CookieConsentBanner />
        <Scripts />
      </body>
    </html>
  ),
});
