import { privatePageHead } from "@/config/seo";
import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { EmailAuth } from "@/components/email-auth";
import { Masthead, SiteFooter } from "@/components/site-frame";

export const Route = createFileRoute("/login")({
  head: () => privatePageHead("Entrar | EditalExato", "Acesso à área interna de publicação do EditalExato."),
  component: Login,
});

function Login() {
  return (
    <div className="flex min-h-screen flex-col">
      <Masthead compact />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-16">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">Acesso</p>
        <h1 className="uppercase mt-3 text-4xl font-bold tracking-tight">Entrar para publicar.</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          A vitrine continua aberta. A área interna é de quem publica as apostilas.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <EmailAuth callbackURL="/interno" />
          {authEnabled
            ? GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/interno" })}
                  className="min-h-12 border-2 border-ink bg-paper px-4 text-sm font-bold tracking-wide uppercase"
                >
                  Continuar com {provider.label}
                </button>
              ))
            : null}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
