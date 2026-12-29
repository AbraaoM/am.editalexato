import { useEffect, useRef, useSyncExternalStore } from "react";
import { useRouterState } from "@tanstack/react-router";
import { GA_MEASUREMENT_ID, META_PIXEL_ID } from "@/config/launch";
import { ANPD_SLUGS } from "@/config/anpd";
import {
  captureUtms,
  COOKIE_CONSENT_SERVER,
  getCookieConsentSnapshot,
  initGoogleAnalytics,
  initMetaPixel,
  normalizeGaMeasurementId,
  normalizePixelId,
  PIXEL_PRICE_BRL,
  subscribeCookieConsent,
  trackGaEvent,
  trackPixelEvent,
} from "@/lib/tracking";

const PIXEL_ID = normalizePixelId(META_PIXEL_ID);
const GA_ID = normalizeGaMeasurementId(GA_MEASUREMENT_ID);

function cargoFromPath(pathname: string): string | null {
  const slug = pathname.replace(/\/+$/, "").replace(/^\//, "");
  return (ANPD_SLUGS as readonly string[]).includes(slug) ? slug : null;
}

/**
 * Guarda as UTMs da visita (sessionStorage) em toda navegação e, só quando
 * NEXT_PUBLIC_META_PIXEL_ID está configurado e o visitante aceitou o aviso de cookies, carrega o Meta Pixel:
 * PageView (carga inicial + navegação client-side) e ViewContent nas rotas /anpd-*.
 * Sem Pixel configurado, não injeta nada.
 *
 * Com NEXT_PUBLIC_GA_MEASUREMENT_ID configurado, carrega o Google Analytics 4 e envia
 * page_view a cada rota (pathname + busca) e view_item nas páginas de cargo /anpd-*.
 */
export function TrackingProvider() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.searchStr });
  const { consent } = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsentSnapshot,
    () => COOKIE_CONSENT_SERVER,
  );
  const initialized = useRef(false);
  const lastPath = useRef<string | null>(null);
  const gaInitialized = useRef(false);
  const lastGaRoute = useRef<string | null>(null);
  const lastGaPath = useRef<string | null>(null);

  useEffect(() => {
    captureUtms(search || window.location.search);
  }, [search, pathname]);

  useEffect(() => {
    if (!PIXEL_ID) return;
    if (consent !== "accepted") {
      initialized.current = false;
      lastPath.current = null;
      return;
    }
    if (!initialized.current) {
      initialized.current = initMetaPixel(PIXEL_ID);
    } else if (lastPath.current !== pathname) {
      trackPixelEvent("PageView");
    }
    if (lastPath.current !== pathname) {
      const cargo = cargoFromPath(pathname);
      if (cargo) {
        trackPixelEvent("ViewContent", { content_name: cargo, content_type: "product", ...PIXEL_PRICE_BRL });
      }
    }
    lastPath.current = pathname;
  }, [pathname, consent]);

  useEffect(() => {
    if (!GA_ID) return;
    if (!gaInitialized.current) gaInitialized.current = initGoogleAnalytics(GA_ID);
    if (!gaInitialized.current) return;
    const route = `${pathname}${search || ""}`;
    if (lastGaRoute.current === route) return;
    lastGaRoute.current = route;
    trackGaEvent("page_view", {
      page_path: route,
      page_location: window.location.href,
      page_title: document.title,
    });
    if (lastGaPath.current !== pathname) {
      lastGaPath.current = pathname;
      const cargo = cargoFromPath(pathname);
      if (cargo) {
        trackGaEvent("view_item", {
          currency: "BRL",
          value: 49,
          items: [{ item_id: cargo, item_name: cargo, price: 49 }],
        });
      }
    }
  }, [pathname, search]);

  return null;
}
