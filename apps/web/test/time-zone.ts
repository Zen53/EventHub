import { afterEach, beforeEach } from "vitest";

// Fuseau horaire des tests : Europe/Paris par défaut (fixé dans
// vitest.config.mts), pour un résultat identique sur toutes les machines et en
// CI (qui tourne en UTC). Pour tout lancer dans un autre fuseau :
// `TZ=America/New_York pnpm test:web`.

/**
 * Change le fuseau pour les tests du `describe` courant, puis remet le
 * précédent. Node relit `process.env.TZ` à chaque modification, `Date` et
 * `Intl` suivent.
 *
 * @example
 * describe("à New York", () => {
 *   withTimeZone("America/New_York");
 *   test("...", () => { ... });
 * });
 */
export function withTimeZone(timeZone: string) {
  let previous: string | undefined;
  beforeEach(() => {
    previous = process.env.TZ;
    process.env.TZ = timeZone;
  });
  afterEach(() => {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  });
}
