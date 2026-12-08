# EditalExato

Vitrine de apostilas alinhadas ao edital. Cada material tem um hotsite e um botão para o Hotmart.

O catálogo fica no Postgres (Neon em produção, PGLite no preview). A área `/interno` publica com login. Agentes usam o MCP em `POST /api/mcp`.

## MCP para agentes

Header: `Authorization: Bearer $PUBLISH_TOKEN`

Ferramenta: `publish_apostila`

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"publish_apostila","arguments":{"slug":"pc-pe-agente-2026","title":"PC-PE","cargo":"Agente","orgao":"PC-PE","edital":"2026","banca":"IDECAN","area":"policia","price":47,"questions":100,"chapters":10,"simulations":1,"summary":"Só o que cai.","items":["Português"],"hotmartUrl":"https://hotmart.com/pt-br"}}}
```

Áreas: `policia`, `tribunais`, `educacao`, `administrativo`, `guardas`. O mesmo slug atualiza a apostila.
