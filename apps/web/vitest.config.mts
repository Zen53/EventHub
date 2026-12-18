import { defineConfig } from "vitest/config";

export default defineConfig({
  // Résout l'alias "@/*" déclaré dans tsconfig.json (option native de Vite 8).
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["**/*.spec.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
    setupFiles: ["./test/setup.ts"],
  },
});
