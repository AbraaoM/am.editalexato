import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "ok"; message: string }
  | { kind: "error"; message: string };

type FormOptinProps = {
  slug: string;
  source?: string;
  heading?: string;
  description?: string;
};

export function FormOptin({
  slug,
  source = "pagina-anpd",
  heading = "Avise-me assim que o checkout abrir e sobre retificações do edital",
  description = "Só e-mail, sem cadastro longo. Avisamos quando o checkout deste cargo abrir, quando sair a amostra grátis e se houver retificação no Edital nº 1/2026 da ANPD.",
}: FormOptinProps) {
  const emailId = useId();
  const consentId = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind === "sending") return;
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent, slug, source, website }),
      });
      const data = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (response.ok && data?.ok) {
        setState({ kind: "ok", message: data.message || "E-mail cadastrado." });
        setEmail("");
        setConsent(false);
      } else {
        setState({ kind: "error", message: data?.message || "Não foi possível cadastrar agora." });
      }
    } catch {
      setState({ kind: "error", message: "Sem conexão. Tente de novo em instantes." });
    }
  }

  return (
    <section id="avisos" aria-labelledby="avisos-heading" className="border-2 border-ink bg-box p-6 sm:p-8">
      <p className="text-xs font-bold tracking-widest text-accent uppercase">Avisos por e-mail</p>
      <h2 id="avisos-heading" className="mt-2 text-2xl font-bold tracking-tight uppercase">
        {heading}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-muted">{description}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 max-w-xl space-y-4">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`${emailId}-site`}>Site</label>
          <input
            id={`${emailId}-site`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor={emailId} className="block text-xs font-bold tracking-wide uppercase">
            Seu e-mail
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="voce@exemplo.com.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 min-h-12 w-full border-2 border-ink bg-paper px-3 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <label htmlFor={consentId} className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            id={consentId}
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 size-5 shrink-0 border-2 border-ink accent-accent"
          />
          <span>
            Autorizo o EditalExato a enviar avisos sobre abertura de checkout, retificações do edital da ANPD e novos
            editais para este e-mail. Posso cancelar quando quiser.{" "}
            <Link to="/privacidade" className="font-bold underline">
              Política de privacidade
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex min-h-12 items-center justify-center bg-ink px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-accent disabled:opacity-60"
        >
          {state.kind === "sending" ? "Enviando..." : "Quero ser avisado"}
        </button>

        {state.kind === "ok" && (
          <p role="status" className="border-l-4 border-ink bg-paper px-3 py-2 text-sm font-bold text-ink">
            {state.message}
          </p>
        )}
        {state.kind === "error" && (
          <p role="alert" className="border-l-4 border-accent bg-paper px-3 py-2 text-sm font-bold text-accent">
            {state.message}
          </p>
        )}
      </form>
    </section>
  );
}
