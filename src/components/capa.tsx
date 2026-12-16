import { Wordmark } from "@/components/wordmark";

type CapaProps = {
  cargo: string;
  orgao: string;
  concurso: string;
  banca: string;
  escolaridade: string;
  prova: string;
};

/** Capa provisória em HTML/CSS, seguindo a estrutura do guia de produção. Sem imagem decorativa. Substituir pela capa final. */
export function Capa({ cargo, orgao, concurso, banca, escolaridade, prova }: CapaProps) {
  return (
    <div
      role="img"
      aria-label={`Capa provisória: ${cargo}, ${orgao}, ${concurso}`}
      className="flex aspect-[3/4] w-full max-w-[300px] border border-ink bg-paper text-ink"
    >
      <div className="w-3 shrink-0 bg-accent" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <Wordmark className="origin-top-left scale-[0.7] self-start" />
        <p className="mt-6 text-[10px] font-bold tracking-widest uppercase">Cargo</p>
        <p className="mt-1 text-2xl leading-tight font-bold tracking-tight uppercase">{cargo}</p>
        <div className="my-3 h-px bg-ink" />
        <p className="text-xs">{orgao}</p>
        <p className="text-xs">{concurso}</p>
        <p className="mt-2 self-start border border-ink px-1.5 py-0.5 text-[10px] font-bold uppercase">
          Material independente, não oficial
        </p>
        <dl className="mt-auto border border-ink text-[10px] leading-tight">
          {[
            ["Banca", banca],
            ["Escolaridade", escolaridade],
            ["Prova", prova],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-2 border-b border-ink px-1.5 py-1 last:border-b-0">
              <dt className="font-bold uppercase">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[8px] leading-tight">Sem vínculo com a banca ou o órgão. Consulte o edital oficial. Capa provisória.</p>
      </div>
    </div>
  );
}
