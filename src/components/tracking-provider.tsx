import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { META_PIXEL_ID } from "@/config/launch";
import { ANPD_SLUGS } from "@/config/anpd";
import { captureUtms, initMetaPixel, normalizePixelId, PIXEL_PRICE_BRL, trackPixelEvent } from "@/lib/tracking";

const PIXEL_ID = normalizePixelId(META_PIXEL_ID);

function cargoFromPath(pathname: string): string | null {
  const slug = pathname.replace(/\/+$/, "").replace(/^\//, "");
  return (ANPD_SLUGS as readonly string[]).includes(slug) ? slug : null;
}

/**
 * Guarda as UTMs da visita (sessionStorage) em toda navegação e, só quando
 * NEXT_PUBLIC_META_PIXEL_ID está configurado, carrega o Meta Pixel:
 * PageView (carga inicial + navegação client-side) e ViewContent nas rotas /anpd-*.
 * Sem Pixel configurado, não injeta nada.
 */
export function TrackingProvider() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.searchStr });
  const initialized = useRef(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    captureUtms(search || window.location.search);
  }, [search, pathname]);

  useEffect(() => {
    if (!PIXEL_ID) return;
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
  }, [pathname]);

  return null;
}
