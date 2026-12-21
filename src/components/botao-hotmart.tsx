import { HOTMART_JANDIRA_URL } from "@/config/launch";

/**
 * Botão de compra. Com o checkout da Hotmart configurado (src/config/launch.ts ou
 * NEXT_PUBLIC_HOTMART_JANDIRA_URL), vira link direto para o checkout. Sem ele,
 * fica desabilitado como "Em breve"; sem link genérico.
 */
export function BotaoHotmart({ className = "" }: { className?: string }) {
  if (HOTMART_JANDIRA_URL) {
    return (
      <a
        href={HOTMART_JANDIRA_URL}
        rel="noopener"
        data-testid="comprar-hotmart"
        className={
          "inline-flex min-h-12 items-center justify-center bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink " +
          className
        }
      >
        Comprar na Hotmart
      </a>
    );
  }
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className={
        "inline-flex min-h-12 items-center justify-center border-2 border-ink px-6 text-sm font-bold tracking-wide text-muted uppercase opacity-80 " +
        className
      }
    >
      Em breve
    </button>
  );
}
