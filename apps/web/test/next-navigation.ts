import { vi } from "vitest";

/**
 * Faux `next/navigation`, branché sur tous les tests par test/setup.ts.
 * Hors d'une application Next, les vrais hooks lèvent une erreur.
 *
 * Dans un test :
 *   import { router, setNavigation } from "@/test/next-navigation";
 *   setNavigation({ pathname: "/profil", searchParams: "next=/evenements" });
 *   ...
 *   expect(router.replace).toHaveBeenCalledWith("/profil");
 */

export const router = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

const state = {
  pathname: "/",
  searchParams: new URLSearchParams(),
  params: {} as Record<string, string | string[]>,
};

/** Fixe l'URL vue par les hooks pour le test en cours. */
export function setNavigation(next: {
  pathname?: string;
  searchParams?: string | Record<string, string>;
  params?: Record<string, string | string[]>;
}) {
  if (next.pathname !== undefined) state.pathname = next.pathname;
  if (next.searchParams !== undefined) {
    state.searchParams = new URLSearchParams(next.searchParams);
  }
  if (next.params !== undefined) state.params = next.params;
}

/** Remet l'URL à "/" et efface les appels au routeur (après chaque test). */
export function resetNavigation() {
  state.pathname = "/";
  state.searchParams = new URLSearchParams();
  state.params = {};
  for (const fn of Object.values(router)) fn.mockReset();
}

/** Contenu du module simulé. redirect et notFound lèvent, comme les vrais. */
export const nextNavigationMock = {
  useRouter: () => router,
  usePathname: () => state.pathname,
  useSearchParams: () => state.searchParams,
  useParams: () => state.params,
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  }),
  permanentRedirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
};
