/**
 * Lista de administradores (ADMIN_EMAILS, separada por vírgula).
 * Comparação sem diferenciar maiúsculas e sem espaços nas pontas.
 * Lista vazia ou ausente = ninguém é admin (falha fechada).
 */

export function parseAdminEmails(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);
}

export function isAdminEmail(
  email: string | null | undefined,
  raw: string | undefined | null = process.env.ADMIN_EMAILS,
): boolean {
  const list = parseAdminEmails(raw);
  if (list.length === 0) return false;
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return list.includes(normalized);
}

export const ADMIN_DENIED_MESSAGE = "Acesso restrito.";
