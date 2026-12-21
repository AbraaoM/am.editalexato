import { createServerFn } from "@tanstack/react-start";
import { AMOSTRA_JANDIRA_URL } from "../config/launch";

export const getAmostraPdf = createServerFn({ method: "GET" }).handler(async () => {
  const { amostraPdfDisponivel } = await import("./amostra.server");
  return { url: AMOSTRA_JANDIRA_URL, disponivel: amostraPdfDisponivel() };
});
