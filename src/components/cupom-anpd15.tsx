/** Cupom ANPD15 em destaque, junto do preço. */
export function CupomAnpd15({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <p data-testid="cupom-anpd15" className={"text-[11px] leading-tight font-bold text-ink " + className}>
        Cupom ANPD15: R$ 41,65 até 11/01
      </p>
    );
  }
  return (
    <p
      data-testid="cupom-anpd15"
      className={"mt-2 text-sm leading-relaxed text-ink " + className}
    >
      <span className="font-bold">Cupom ANPD15: 15% de desconto.</span> De R$ 49 por{" "}
      <span className="font-bold">R$ 41,65</span>. Digite ANPD15 no checkout da Hotmart. Válido até 11/01/2027, às
      23h59 (horário de Brasília).
    </p>
  );
}
