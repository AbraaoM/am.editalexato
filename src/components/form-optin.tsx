import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

/** Formulário enxuto de opt-in: só e-mail + autorização. */
export function FormOptin({ slug }: { slug: string }) {
  const id = useId();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setEnviando(true);
    setStatus(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          consent: data.get("consent") === "on",
          slug,
          source: "pagina-apostila",
          website: String(data.get("website") ?? ""),
        }),
      });
      const json = (await res.json()) as { ok: boolean; message: string };
      setStatus({ ok: Boolean(json.ok), message: json.message ?? "Não foi possível cadastrar agora." });
      if (res.ok && json.ok) form.reset();
    } catch {
      setStatus({ ok: false, message: "Não foi possível cadastrar agora. Tente de novo mais tarde." });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mt-14 border-t-2 border-ink pt-6" aria-labelledby={`${id}-titulo`} id="avise-me">
      <h2 id={`${id}-titulo`} className="uppercase text-2xl font-bold tracking-tight">
        Avise-me sobre retificações e novos editais
      </h2>
      <p className="mt-2 text-sm text-muted">Só o seu e-mail. Sem nome, sem telefone.</p>
      <form onSubmit={onSubmit} className="mt-6 max-w-xl" noValidate>
        <label htmlFor={`${id}-email`} className="block text-xs font-bold tracking-wide uppercase">
          E-mail
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            className="min-h-12 w-full flex-1 border-2 border-ink bg-paper px-3 text-base text-ink"
          />
          <button
            type="submit"
            disabled={enviando}
            className="inline-flex min-h-12 items-center justify-center bg-ink px-6 text-sm font-bold tracking-wide text-paper uppercase disabled:opacity-70"
          >
            {enviando ? "Enviando…" : "Quero ser avisado"}
          </button>
        </div>
        {/* Honeypot anti-spam: invisível para pessoas e leitores de tela. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${id}-website`}>Não preencha este campo</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed">
          <input name="consent" type="checkbox" required className="mt-1 size-5 shrink-0 accent-ink" />
          <span>
            Aceito receber avisos sobre retificações deste edital e novos materiais do EditalExato. Posso cancelar quando
            quiser. Veja a{" "}
            <Link to="/privacidade" className="font-bold underline">
              política de privacidade
            </Link>
            .
          </span>
        </label>
        <p role="status" aria-live="polite" className={"mt-4 text-sm font-bold " + (status && !status.ok ? "text-accent" : "")}>
          {status?.message ?? ""}
        </p>
      </form>
    </section>
  );
}
