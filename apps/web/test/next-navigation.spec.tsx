import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  notFound,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { describe, expect, test } from "vitest";
import { router, setNavigation } from "./next-navigation";

function Example() {
  const pathname = usePathname();
  const next = useSearchParams().get("next");
  const { push } = useRouter();
  return (
    <button type="button" onClick={() => push(next ?? "/")}>
      {pathname}
    </button>
  );
}

describe("faux next/navigation", () => {
  test("expose l'URL fixée par setNavigation", () => {
    setNavigation({ pathname: "/connexion", searchParams: "next=/profil" });

    render(<Example />);

    expect(screen.getByRole("button")).toHaveTextContent("/connexion");
  });

  test("enregistre les navigations du routeur", async () => {
    setNavigation({ searchParams: { next: "/profil" } });
    render(<Example />);

    await userEvent.click(screen.getByRole("button"));

    expect(router.push).toHaveBeenCalledWith("/profil");
  });

  test("repart de / sans navigation entre deux tests", () => {
    render(<Example />);

    expect(screen.getByRole("button")).toHaveTextContent("/");
    expect(router.push).not.toHaveBeenCalled();
  });

  test("notFound lève une erreur, comme celui de Next", () => {
    expect(() => notFound()).toThrow("NEXT_NOT_FOUND");
  });
});
