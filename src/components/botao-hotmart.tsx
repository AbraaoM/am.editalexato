/** Botão de compra. Fica desabilitado até existir o produto na Hotmart; sem link genérico. */
export function BotaoHotmart({ className = "" }: { className?: string }) {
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
