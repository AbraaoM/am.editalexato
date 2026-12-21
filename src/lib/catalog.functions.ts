import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/**
 * A vitrine pública lê só src/config/anpd.ts e src/data/catalog.ts.
 * O catálogo no banco não alimenta as páginas públicas.
 */
export const publishInterno = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { saveApostila } = await import("./catalog.server");
    return saveApostila(data, { publishedBy: context.userId, source: "interno" });
  });
