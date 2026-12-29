/** Wordmark: texto em Inter Bold com a barra grossa abaixo. Só preto sobre creme; invertido (creme sobre preto) em capas e rodapés. */
export function Wordmark({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  const cor = inverted ? "text-paper" : "text-ink";
  const barra = inverted ? "bg-paper" : "bg-ink";
  return (
    <span className={"inline-flex flex-col " + cor + " " + className}>
      <span className="text-lg leading-none font-bold tracking-tight" aria-hidden="true">
        EDITALEXATO
      </span>
      <span className={"mt-1 block h-1 w-full " + barra} aria-hidden="true" />
      <span className="sr-only">EditalExato</span>
    </span>
  );
}
