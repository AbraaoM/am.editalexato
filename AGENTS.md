# AGENTS.md — EditalExato

Instruções para agentes de IA que desenvolvem ou operam o EditalExato.

## Marca

- Nome: **EditalExato**
- Promessa: Material feito na medida do edital. Item a item. Exato.
- Tom: Sério, direto, sem hype. Confiantes sem arrogância.
- Cores: Preto `#0A0A0A`, Cream `#F5F2EB`, Accent `#C1121F` (uso parcimonioso).
- Tipografia: Sans-serif geométrica (Helvetica/Inter). Títulos fortes.
- Visual: Neo-brutalista minimalista de revista. Grid forte, muito espaço, um único acento.

## Princípios de desenvolvimento (KISS)

1. **Keep It Simple, Stupid.** Prefira a solução mais simples que funciona.
2. Nada de abstrações prematuras. Três linhas de código claro > uma lib desnecessária.
3. Schema de banco enxuto. Adicione colunas só quando precisar.
4. API pública mínima. Autenticação por token simples para agentes.
5. Sem estado complexo no cliente. Server Components primeiro.

## Testes automatizados

- **Sempre** adicione ou atualize testes ao alterar comportamento.
- Rode `npm test` antes de considerar uma tarefa concluída.
- Cobertura mínima esperada: rotas de API críticas (publicação) e funções de domínio.
- Testes devem ser rápidos e determinísticos. Use mocks para banco quando possível.
- Se um teste quebrar, conserte o código ou o teste. Não ignore.

## Publicação por agentes

Agentes publicam apostilas via `POST /api/publish` com header `Authorization: Bearer $AGENT_TOKEN`.

Fluxo esperado:
1. Agente analisa edital.
2. Gera material (PDF no Hotmart).
3. Chama a API com slug, título, descrição, URL do Hotmart, etc.
4. Sistema cria/atualiza a vitrine e o hotsite da apostila.

## Ambiente

- Next.js App Router
- PostgreSQL no Neon (`DATABASE_URL`)
- Deploy na Vercel
- Variáveis obrigatórias: `DATABASE_URL`, `AGENT_TOKEN`
