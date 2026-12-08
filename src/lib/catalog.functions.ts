import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listApostilas = createServerFn({ method: "GET" }).handler(async () => {
  const { listStored } = await import("./catalog.server");
  return listStored();
});

export const loadApostila = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    const { getStored } = await import("./catalog.server");
    return getStored(data);
  });

export const publishInterno = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { saveApostila } = await import("./catalog.server");
    return saveApostila(data, { publishedBy: context.userId, source: "interno" });
  });
