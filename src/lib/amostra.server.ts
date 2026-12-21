import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { AMOSTRA_JANDIRA_URL } from "../config/launch.ts";

/**
 * Diz se o PDF da amostra grátis pode ser oferecido para download (só servidor).
 * - URL externa (https://...): confia na configuração.
 * - Caminho local (/amostras/...): só oferece se o arquivo existir em public/.
 *   Assim o botão nunca aponta para um 404 antes de o PDF ser adicionado.
 */
export function amostraPdfDisponivel(url: string = AMOSTRA_JANDIRA_URL, root: string = process.cwd()): boolean {
  if (/^https:\/\//.test(url)) return true;
  if (!url.startsWith("/") || url.includes("..")) return false;
  const rel = normalize(url.split("?")[0].slice(1));
  return existsSync(join(root, "public", rel));
}
