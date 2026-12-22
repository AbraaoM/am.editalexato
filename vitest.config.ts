import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Os testes em src/ usam node:test. O alias permite rodá-los com `npx vitest run src/`
// sem alterar os arquivos nem o `npm test` (node --test).
export default defineConfig({
  resolve: {
    alias: {
      "node:test": fileURLToPath(new URL("./test/node-test-shim.ts", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: { include: ["src/**/*.test.ts"] },
});
