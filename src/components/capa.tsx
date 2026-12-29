import { cargoCapaPath } from "@/config/seo";
import type { AnpdCargo } from "@/config/anpd";

type CapaProps = {
  cargo: AnpdCargo;
};

/** Capa final da apostila (arquivo da Hotmart, 600×600), servida de public/capas. */
export function Capa({ cargo }: CapaProps) {
  return (
    <img
      src={cargoCapaPath(cargo)}
      width={600}
      height={600}
      alt={`Capa da apostila ANPD 2026/2027 · ${cargo.tituloCompleto}. Material independente, não oficial.`}
      className="aspect-square w-full max-w-[300px] border border-ink"
      loading="eager"
      fetchPriority="high"
      decoding="async"
    />
  );
}
