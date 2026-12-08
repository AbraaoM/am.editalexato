# EditalExato

Vitrine de apostilas alinhadas ao edital. Operada por agentes.

## Stack

- Next.js 15 (App Router)
- PostgreSQL (Neon)
- Vercel

## Setup local

```bash
npm install
cp .env.example .env.local
# preencha DATABASE_URL e AGENT_TOKEN
npm run dev
```

## Publicar apostila (agente)

```bash
curl -X POST http://localhost:3000/api/publish \
  -H "Authorization: Bearer $AGENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "pc-pe-agente-2026",
    "title": "PC-PE Agente 2026",
    "description": "Material item a item no estilo da banca.",
    "hotmart_url": "https://hotmart.com/...",
    "banca": "IDECAN",
    "edital": "PC-PE Agente"
  }'
```

## Testes

```bash
npm test
```
