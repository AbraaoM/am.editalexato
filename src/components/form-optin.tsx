import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { AMOSTRA_PDF_URL } from "@/config/launch";
import { trackGaEvent, trackPixelEvent } from "@/lib/tracking";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "ok"; message: string; sampleUrl: string }
  | { kind: "error"; message: string };

type FormOptinProps = {
  slug: string;
  source?: string;
  heading?: string;
  description?: string;
};

/** Aceita só o caminho local da amostra ou uma URL https, para não renderizar link inesperado. */
function safeSampleUrl(url: unknown): string {
  if (typeof url !== "string" || !url) return AMOSTRA_PDF_URL;
  if (url.startsWith("/amostras/") && !url.includes("..")) return url;
  if (/^https:\/\//.test(url)) return url;
  return AMOSTRA_PDF_URL;
}

export function FormOptin({
  slug,
  source = "pagina-anpd",
  heading = "Baixe a amostra grátis em PDF",
  description = "Amostra grátis: Conhecimentos Básicos comuns aos 4 cargos + questões comentadas do Cargo 3. O download do PDF é liberado na hora, aqui mesmo, sem cadastro. Se quiser receber avisos sobre retificações do Edital nº 1/2026 da ANPD e novos editais, informe seu e-mail e marque a autorização (opcional).",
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
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; sampleUrl?: string }
        | null;
      if (response.ok && data?.ok) {
        setState({
          kind: "ok",
          message: data.message || "Pronto. Sua amostra grátis em PDF está liberada abaixo.",
          sampleUrl: safeSampleUrl(data.sampleUrl),
        });
        setEmail("");
        setConsent(false);
        trackPixelEvent("Lead", { content_name: "amostra-gratis-anpd", content_category: slug });
        trackGaEvent("generate_lead", { content_name: "amostra-gratis-anpd", cargo: slug });
      } else {
        setState({ kind: "error", message: data?.message || "Não foi possível cadastrar agora." });
      }
    } catch {
      setState({ kind: "error", message: "Sem conexão. Tente de novo em instantes." });
    }
  }

  return (
    <section
      id="avisos"
      aria-labelledby="avisos-heading"
      data-testid="amostra-gratis"
      className="border-2 border-ink bg-box p-6 sm:p-8"
    >
      <span id="amostra" className="sr-only" aria-hidden="true" />
      <p className="text-xs font-bold tracking-widest text-accent uppercase">Amostra grátis em PDF</p>
      <h2 id="avisos-heading" className="mt-2 text-2xl font-bold tracking-tight uppercase">
        {heading}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-muted">{description}</p>

      {state.kind === "ok" ? (
        <div role="status" className="mt-6 max-w-xl space-y-4">
          <p className="border-l-4 border-ink bg-paper px-3 py-2 text-sm font-bold text-ink">{state.message}</p>
          <a
            href={state.sampleUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            data-testid="baixar-amostra"
            className="inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold tracking-wide text-paper uppercase transition-colors duration-200 hover:bg-ink"
          >
            <Download className="size-4" aria-hidden="true" />
            Baixar amostra grátis (PDF)
          </a>
          <p className="text-xs leading-relaxed text-muted">
            Se o download não começar,{" "}
            <a href={state.sampleUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline">
              abra o PDF em outra aba
            </a>
            .
          </p>
        </div>
      ) : (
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
              Seu e-mail (opcional)
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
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
              (Opcional) Autorizo o EditalExato a enviar avisos sobre retificações do edital da ANPD e novos editais
              para este e-mail. Sem essa autorização, seu e-mail não é guardado. Posso cancelar quando quiser.{" "}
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
            {state.kind === "sending" ? "Liberando..." : "Liberar amostra grátis (PDF)"}
          </button>

          {state.kind === "error" && (
            <p role="alert" className="border-l-4 border-accent bg-paper px-3 py-2 text-sm font-bold text-accent">
              {state.message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
