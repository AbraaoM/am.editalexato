import { ArrowUpRight } from "lucide-react";

type BotaoHotmartProps = {
  url: string;
  label?: string;
  fallbackHref?: string;
  fallbackLabel?: string;
  className?: string;
};

/**
 * Botão de compra via Hotmart.
 * Quando a URL https:// está configurada em src/config/anpd.ts, abre o checkout da Hotmart.
 * Quando vazia, direciona para o formulário de captura de lead da página.
 */
export function BotaoHotmart({
  url,
  label = "Comprar na Hotmart",
  fallbackHref = "#avisos",
  fallbackLabel = "Avise-me quando abrir o checkout",
  className = "",
}: BotaoHotmartProps) {
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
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
