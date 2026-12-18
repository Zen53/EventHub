// Chargé avant chaque fichier de test (voir vitest.config.mts).
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { resetNavigation } from "./next-navigation";

// Les hooks de next/navigation n'existent pas hors de Next : faux module partout.
vi.mock("next/navigation", async () => {
  const { nextNavigationMock } = await import("./next-navigation");
  return nextNavigationMock;
});

afterEach(() => {
  // Sans `globals: true`, Testing Library ne démonte pas les composants seul.
  cleanup();
  // Annule les mockFetch() du test.
  vi.unstubAllGlobals();
  resetNavigation();
});
