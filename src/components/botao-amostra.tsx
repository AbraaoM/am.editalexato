import { Download } from "lucide-react";

/**
 * Botão da amostra grátis em PDF.
 * Com o PDF disponível: link direto de download. Sem o PDF: leva à amostra na própria página (#amostra).
 */
export function BotaoAmostra({ url, disponivel, className = "" }: { url: string; disponivel: boolean; className?: string }) {
  const base =
    "inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink px-6 text-sm font-bold tracking-wide uppercase transition-colors duration-200 ";
  if (disponivel) {
    return (
      <a href={url} download className={base + "bg-paper text-ink hover:bg-ink hover:text-paper " + className} data-testid="amostra-pdf">
        <Download className="size-4" aria-hidden="true" />
        Baixar amostra grátis (PDF)
      </a>
    );
  }
  return (
    <a href="#amostra" className={base + "bg-paper text-ink hover:bg-ink hover:text-paper " + className} data-testid="amostra-pagina">
      Ver amostra grátis
    </a>
  );
}
