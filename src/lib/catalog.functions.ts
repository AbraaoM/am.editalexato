import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/**
 * A vitrine pública lê só src/data/catalog.ts (a apostila real de Jandira).
 * O catálogo no banco não alimenta mais as páginas públicas: o banco de produção
 * pode ter linhas antigas de teste, que não devem aparecer para o público.
 */
export const publishInterno = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { saveApostila } = await import("./catalog.server");
    return saveApostila(data, { publishedBy: context.userId, source: "interno" });
  });
