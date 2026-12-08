import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export function EmailAuth({ callbackURL }: { callbackURL: string }) {
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const done = mode === "criar"
          ? authClient.signUp.email({ email, password, name: name.trim() || email, callbackURL })
          : authClient.signIn.email({ email, password, callbackURL });
        void done
          .then((result) => {
            if (result.error) {
              setError(result.error.message ?? "Não foi possível entrar.");
              setPending(false);
              return;
            }
            window.location.assign(callbackURL);
          })
          .catch(() => {
            setError("Não foi possível entrar.");
            setPending(false);
          });
      }}
    >
      {mode === "criar" ? (
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome"
          className="min-h-11 border-2 border-ink bg-transparent px-3 outline-none"
        />
      ) : null}
      <input
        required
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="E-mail"
        autoComplete="email"
        className="min-h-11 border-2 border-ink bg-transparent px-3 outline-none"
      />
      <input
        required
        type="password"
        minLength={8}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Senha"
        autoComplete={mode === "criar" ? "new-password" : "current-password"}
        className="min-h-11 border-2 border-ink bg-transparent px-3 outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 bg-accent px-4 text-sm font-extrabold tracking-wide text-paper uppercase disabled:opacity-60"
      >
        {pending ? "Aguarde…" : mode === "criar" ? "Criar conta" : "Entrar"}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === "entrar" ? "criar" : "entrar")}
        className="min-h-11 text-xs font-bold tracking-wide uppercase"
      >
        {mode === "entrar" ? "Ainda não tenho conta" : "Já tenho conta"}
      </button>
      {error ? <p className="text-sm font-bold text-accent">{error}</p> : null}
    </form>
  );
}
