import { describe, expect, test } from "vitest";
import { jsonResponse, mockFetch } from "./fetch";

describe("mockFetch", () => {
  test("sert la route correspondant à la méthode et au chemin", async () => {
    mockFetch({ "POST /auth/login": jsonResponse({ ok: true }, 201) });

    const response = await fetch("/auth/login", { method: "POST" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
  });

  test("ignore l'origine de l'URL", async () => {
    mockFetch({ "GET /me": jsonResponse({ id: "1" }) });

    const response = await fetch("http://api:3001/me");

    expect(await response.json()).toEqual({ id: "1" });
  });

  test("préfère la route avec query string à celle sans", async () => {
    mockFetch({
      "GET /events": jsonResponse({ page: 1 }),
      "GET /events?page=2": jsonResponse({ page: 2 }),
    });

    expect(await (await fetch("/events?page=2")).json()).toEqual({ page: 2 });
    expect(await (await fetch("/events?page=3")).json()).toEqual({ page: 1 });
  });

  test("sert une Response fixe à chaque appel", async () => {
    mockFetch({ "GET /me": jsonResponse({ id: "1" }) });

    await (await fetch("/me")).json();

    expect(await (await fetch("/me")).json()).toEqual({ id: "1" });
  });

  test("passe l'URL et les options de l'appel à une route calculée", async () => {
    mockFetch({
      "GET /me": ({ init }) =>
        new Headers(init?.headers).get("Authorization") === "Bearer token"
          ? jsonResponse({ id: "1" })
          : jsonResponse({ error: { code: "UNAUTHORIZED" } }, 401),
    });

    const anonymous = await fetch("/me");
    const authenticated = await fetch("/me", {
      headers: { Authorization: "Bearer token" },
    });

    expect(anonymous.status).toBe(401);
    expect(authenticated.status).toBe(200);
  });

  test("enregistre les appels pour les vérifier ensuite", async () => {
    const fetchMock = mockFetch({
      "POST /auth/logout": new Response(null, { status: 204 }),
    });

    await fetch("/auth/logout", { method: "POST" });

    expect(fetchMock).toHaveBeenCalledWith("/auth/logout", { method: "POST" });
  });

  test("fait échouer un appel non simulé en listant les routes", async () => {
    mockFetch({ "GET /me": jsonResponse({}) });

    await expect(fetch("/events", { method: "POST" })).rejects.toThrow(
      /fetch non simulé : POST \/events\nRoutes simulées : GET \/me/,
    );
  });
});
