// Chargé avant chaque fichier de test (voir vitest.config.mts).
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Sans `globals: true`, Testing Library ne démonte pas les composants seul.
afterEach(() => {
  cleanup();
});
