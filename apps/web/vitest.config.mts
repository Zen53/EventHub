import { defineConfig } from "vitest/config";

// Fuseau fixe pour des tests de dates reproductibles (la CI tourne en UTC).
// Lu au lancement, avant le démarrage des workers ; surchargeable avec TZ=...
process.env.TZ ||= "Europe/Paris";

export default defineConfig({
  // Résout l'alias "@/*" déclaré dans tsconfig.json (option native de Vite 8).
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["**/*.spec.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
    setupFiles: ["./test/setup.ts"],
    coverage: {
      provider: "v8",
      include: [
        "app/**/*.{ts,tsx}",
        "components/**/*.{ts,tsx}",
        "lib/**/*.{ts,tsx}",
      ],
      exclude: ["**/*.spec.{ts,tsx}"],
      reporter: ["text", "json-summary", "json"],
      reportOnFailure: true,
    },
  },
});
