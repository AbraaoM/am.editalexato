import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, signIn } from "@/lib/auth/client";
import { SignInGate, UserButton } from "@/lib/auth/gates";
import { EmailAuth } from "@/components/email-auth";
import { PUBLISH_AREAS } from "@/lib/publish";
import { publishInterno } from "@/lib/catalog.functions";
import { Masthead, SiteFooter } from "@/components/site-frame";

export const Route = createFileRoute("/interno")({
  head: () => ({
    meta: [
      { title: "Área interna | EditalExato" },
      {
        name: "description",
        content: "Área interna de publicação e gerenciamento das apostilas do EditalExato.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Interno,
});

const empty = {
  slug: "",
  title: "",
  cargo: "",
  orgao: "",
  edital: "",
  banca: "",
  area: "policia",
  price: "",
  questions: "",
  chapters: "",
  simulations: "",
  summary: "",
  items: "",
  hotmartUrl: "",
};

function Interno() {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <SignInGate
        fallback={
          <main className="mx-auto w-full max-w-md flex-1 px-5 py-16">
            <h1 className="uppercase text-4xl font-bold tracking-tight">Entre para publicar.</h1>
            <div className="mt-8 flex flex-col gap-3">
              <EmailAuth callbackURL="/interno" />
              {GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/interno" })}
                  className="min-h-12 border-2 border-ink px-4 text-sm font-bold uppercase"
                >
                  Continuar com {provider.label}
                </button>
              ))}
            </div>
          </main>
        }
      >
        <Editor />
      </SignInGate>
      <SiteFooter />
    </div>
  );
}

function Editor() {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");
  const [slug, setSlug] = useState("");
  const [pending, setPending] = useState(false);

  function set(key: keyof typeof empty, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-accent uppercase">Área interna</p>
          <h1 className="uppercase mt-2 text-4xl font-bold tracking-tight">Publicar apostila</h1>
        </div>
        <UserButton />
      </div>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        O mesmo contrato do MCP <span className="font-bold text-ink">publish_apostila</span> em{" "}
        <span className="font-bold text-ink">POST /api/mcp</span>. Agentes autenticam com{" "}
        <span className="font-bold text-ink">Authorization: Bearer</span> e o token{" "}
        <span className="font-bold text-ink">PUBLISH_TOKEN</span>.
      </p>
      <form
        className="mt-8 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setPending(true);
          setMessage("");
          setSlug("");
          const payload = {
            ...form,
            questions: Number(form.questions),
            chapters: Number(form.chapters),
            simulations: Number(form.simulations),
            items: form.items.split("\n").map((line) => line.trim()).filter(Boolean),
          };
          void publishInterno({ data: payload })
            .then((result) => {
              if (result.ok) {
                setSlug(result.slug);
                setMessage("Publicado.");
              } else {
                setMessage(result.error);
              }
            })
            .catch(() => setMessage("Não foi possível publicar. Entre de novo."))
            .finally(() => setPending(false));
        }}
      >
        {(
          [
            ["slug", "Slug"],
            ["title", "Título"],
            ["cargo", "Cargo"],
            ["orgao", "Órgão"],
            ["edital", "Edital"],
            ["banca", "Banca"],
            ["price", "Preço"],
            ["questions", "Questões"],
            ["chapters", "Capítulos"],
            ["simulations", "Simulados"],
            ["hotmartUrl", "Link do Hotmart"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="grid gap-1 text-xs font-bold tracking-wide uppercase">
            {label}
            <input
              required
              value={form[key]}
              onChange={(event) => set(key, event.target.value)}
              className="min-h-11 border-2 border-ink bg-transparent px-3 text-base font-normal normal-case outline-none"
            />
          </label>
        ))}
        <label className="grid gap-1 text-xs font-bold tracking-wide uppercase">
          Área
          <select
            value={form.area}
            onChange={(event) => set("area", event.target.value)}
            className="min-h-11 border-2 border-ink bg-paper px-3 text-base font-normal normal-case"
          >
            {PUBLISH_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs font-bold tracking-wide uppercase">
          Resumo
          <textarea
            required
            value={form.summary}
            onChange={(event) => set("summary", event.target.value)}
            className="min-h-24 border-2 border-ink bg-transparent px-3 py-2 text-base font-normal normal-case outline-none"
          />
        </label>
        <label className="grid gap-1 text-xs font-bold tracking-wide uppercase">
          Itens, um por linha
          <textarea
            required
            value={form.items}
            onChange={(event) => set("items", event.target.value)}
            className="min-h-32 border-2 border-ink bg-transparent px-3 py-2 text-base font-normal normal-case outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 bg-accent px-4 text-sm font-bold tracking-wide text-paper uppercase disabled:opacity-60"
        >
          {pending ? "Publicando…" : "Publicar na vitrine"}
        </button>
      </form>
      {message ? <p className="mt-4 text-sm font-bold">{message}</p> : null}
      {slug ? (
        <a href={`/${slug}`} className="mt-2 inline-flex text-sm font-bold underline">
          Abrir /{slug}
        </a>
      ) : null}
    </main>
  );
}
