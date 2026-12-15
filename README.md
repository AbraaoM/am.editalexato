# EditalExato

Apostilas de concurso organizadas pelo conteúdo programático do edital. Hoje o site mostra uma apostila: Auxiliar Administrativo, Jandira/SP (VUNESP, Concurso Público nº 1/2026).

## Fonte dos dados públicos

As páginas públicas (`/` e `/apostila/$slug`) leem só `src/data/catalog.ts`. Sumário, páginas (103), questões (173) e as 5 questões de amostra foram copiados do material revisado em 06/12/2026. Não coloque número ou preço ali sem fonte.

Pendentes, marcados como placeholder no site: preço (`R$ 29–39 (a definir)`), nome do autor, controlador e contato nas páginas `/termos` e `/privacidade`, e o link de compra. O botão de compra fica desabilitado ("Em breve") até existir o produto na Hotmart.

O aviso legal (`AVISO_LEGAL` em `src/data/catalog.ts`) aparece no rodapé e em cada página de apostila.

## Marca

Preto #0A0A0A, creme #F5F2EB, destaque #C1121F, fonte Inter (pacote `@fontsource-variable/inter`, servida pelo próprio site).

## Área interna e MCP

O catálogo do Postgres (Neon em produção, PGLite no preview) e a área `/interno` (com login) continuam existindo, mas **não alimentam mais a vitrine pública**. `POST /api/mcp` exige `Authorization: Bearer $PUBLISH_TOKEN`.

Ferramenta: `publish_apostila` (mesmo slug atualiza a apostila). Áreas: `policia`, `tribunais`, `educacao`, `administrativo`, `guardas`.

## Comandos

`npm run build`, `npm run lint`, `npm run typecheck`, `npm test`.
