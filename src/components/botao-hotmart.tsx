import { useEffect, useState, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  buildHotmartCheckoutUrl,
  captureUtms,
  PIXEL_PRICE_BRL,
  sendCheckoutClick,
  trackGaEvent,
  trackPixelEvent,
} from "@/lib/tracking";

type BotaoHotmartProps = {
  url: string;
  /** Slug do cargo, usado em sck e no evento InitiateCheckout. */
  cargoSlug?: string;
  label?: string;
  fallbackHref?: string;
  fallbackLabel?: string;
  className?: string;
  /** Posição do botão na página (topo, meio, fim, barra-mobile), para medir qual CTA leva ao checkout. */
  posicao?: CtaPosicao;
};

export type CtaPosicao = "topo" | "meio" | "fim" | "barra-mobile";

/**
 * Botão de compra via Hotmart.
 * Quando a URL https:// está configurada em src/config/anpd.ts, abre o checkout da Hotmart.
 * Quando vazia, direciona para o formulário de captura de lead da página.
 *
 * No servidor (e sem JS) o href é o link base exato da Hotmart. No navegador, o href passa a
 * levar src/sck com cargo + UTMs da visita. O clique registra /api/track e InitiateCheckout (se houver Pixel).
 */
export function BotaoHotmart({
  url,
  cargoSlug = "",
  label = "Comprar na Hotmart",
  fallbackHref = "#avisos",
  fallbackLabel = "Avise-me quando abrir o checkout",
  className = "",
  posicao,
}: BotaoHotmartProps) {
  const [href, setHref] = useState(url);

  useEffect(() => {
    if (!url) return;
    const utms = captureUtms(window.location.search);
    setHref(buildHotmartCheckoutUrl(url, cargoSlug, utms));
  }, [url, cargoSlug]);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    const utms = captureUtms(window.location.search);
    const finalUrl = buildHotmartCheckoutUrl(url, cargoSlug, utms);
    if (finalUrl !== href) {
      // Garante src/sck mesmo se o clique acontecer antes do efeito (ou em abrir em nova aba).
      event.currentTarget.href = finalUrl;
    }
    try {
      const parsed = new URL(finalUrl);
      sendCheckoutClick({
        event: "checkout_click",
        cargo: cargoSlug,
        ...(posicao ? { posicao } : {}),
        src: parsed.searchParams.get("src") ?? "",
        sck: parsed.searchParams.get("sck") ?? "",
        path: window.location.pathname,
        utms,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });
    } catch {
      // URL inesperada: não bloqueia a ida ao checkout.
    }
    if (cargoSlug) {
      trackPixelEvent("InitiateCheckout", {
        content_name: cargoSlug,
        content_type: "product",
        ...PIXEL_PRICE_BRL,
        ...(posicao ? { cta_position: posicao } : {}),
      });
      trackGaEvent("begin_checkout", {
        currency: "BRL",
        value: 49,
        cargo: cargoSlug,
        items: [{ item_id: cargoSlug, item_name: cargoSlug, price: 49 }],
        ...(posicao ? { cta_position: posicao } : {}),
      });
    }
  }

  if (url) {
    return (
      <a
        href={href || url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        onAuxClick={onClick}
        data-hotmart-checkout={cargoSlug || undefined}
        data-cta-position={posicao}
        className={
          "inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink " +
          className
        }
      >
        {label}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    );
  }
  return (
    <a
      href={fallbackHref}
      className={
        "inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink " +
        className
      }
    >
      {fallbackLabel}
    </a>
  );
}
