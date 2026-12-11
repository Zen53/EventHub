"use client";

import { useSession } from "@/lib/auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const linkClass =
  "text-sm font-medium text-[#6d6258] transition hover:text-[#e24a1b]";
const activeLinkClass = "text-sm font-medium text-[#e24a1b]";

/** La page courante est `href` ou l'une de ses sous-pages. */
const isActive = (pathname: string | null, href: string) =>
  pathname === href || (pathname?.startsWith(`${href}/`) ?? false);

function NavLinks({ pathname }: { pathname: string | null }) {
  const status = useSession();
  const isAuthenticated = status === "authenticated";

  const links = [
    { href: "/catalogue", label: "Catalogue" },
    { href: "/mes-evenements", label: "Mes événements" },
    { href: "/evenements/nouveau", label: "Créer un événement" },
    isAuthenticated
      ? { href: "/profil", label: "Profil" }
      : { href: "/connexion", label: "Connexion" },
  ];

  return (
    <ul className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
      {links.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={active ? activeLinkClass : linkClass}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

export default function AppNav() {
  return (
    <header className="border-b border-[#e6dfd4] bg-[#f6f1e7]">
      <nav
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4 sm:px-12"
        aria-label="Navigation principale"
      >
        <Link
          href="/"
          className="shrink-0 text-xs font-medium tracking-[0.28em] text-[#e24a1b]"
        >
          EVENTHUB
        </Link>

        {/* Sur une route à paramètre dynamique (/evenements/[id]), usePathname
            suspend pendant le prérendu : on affiche les liens sans état actif. */}
        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
