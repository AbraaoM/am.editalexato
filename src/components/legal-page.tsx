import type { ReactNode } from "react";
import { Masthead, SiteFooter } from "@/components/site-frame";

// Controlador e contato vêm da configuração central (src/config/launch.ts).
export { CONTROLADOR, CONTATO_PRIVACIDADE } from "@/config/launch";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">Documento legal</p>
        <h1 className="mt-3 text-3xl leading-none font-bold tracking-[0.01em] text-balance uppercase sm:text-5xl">{title}</h1>
        <div className="mt-5 h-1 w-14 bg-accent" />
        <p className="mt-5 text-sm text-muted">
          Versão provisória. Vigência: [data a definir]. Texto a ser revisado antes da venda.
        </p>
        <div className="mt-8 space-y-8">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-ink pt-4">
      <h2 className="text-lg font-bold uppercase">{title}</h2>
      <div className="mt-2 space-y-3 text-base leading-relaxed text-pretty">{children}</div>
    </section>
  );
}
