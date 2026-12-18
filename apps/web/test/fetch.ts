import { vi } from "vitest";

/** Réponse simulée : une `Response` fixe, ou une fonction pour une réponse calculée. */
export type FetchRoute =
  | Response
  | ((request: { url: URL; init: RequestInit | undefined }) =>
      | Response
      | Promise<Response>);

/** Réponse JSON, par défaut en 200. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Remplace `fetch` par une fausse API, le temps du test (restauré
 * automatiquement après chaque test, voir test/setup.ts).
 *
 * Les clés sont "MÉTHODE /chemin", avec ou sans query string :
 * "GET /events?page=2" est cherché avant "GET /events". L'origine est ignorée :
 * "/me" et "http://api:3001/me" correspondent tous deux à "GET /me".
 *
 * Un appel sans route correspondante fait échouer le test, avec la liste des
 * routes simulées. Renvoie le mock pour inspecter les appels :
 * `fetchMock.mock.calls[0][1]?.headers`.
 *
 * @example
 * const fetchMock = mockFetch({
 *   "POST /auth/login": jsonResponse({ error: { code: "INVALID_CREDENTIALS" } }, 401),
 *   "GET /me": ({ init }) => jsonResponse(user),
 * });
 */
export function mockFetch(routes: Record<string, FetchRoute>) {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const raw = input instanceof Request ? input.url : String(input);
      const url = new URL(raw, "http://localhost");
      const method = (
        init?.method ?? (input instanceof Request ? input.method : "GET")
      ).toUpperCase();

      const route =
        routes[`${method} ${url.pathname}${url.search}`] ??
        routes[`${method} ${url.pathname}`];
      if (!route) {
        throw new Error(
          `fetch non simulé : ${method} ${url.pathname}${url.search}\n` +
            `Routes simulées : ${Object.keys(routes).join(", ") || "aucune"}`,
        );
      }
      // Une Response ne se lit qu'une fois : on en sert une copie à chaque appel.
      return typeof route === "function" ? route({ url, init }) : route.clone();
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
