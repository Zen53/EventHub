"use client";

import { apiFetch, logout, useSession } from "@/lib/auth";
import { userSchema } from "@eventhub/schemas";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

const isActive = (pathname: string | null, href: string) =>
  pathname === href || (pathname?.startsWith(`${href}/`) ?? false);

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-3.5 w-3.5 opacity-60 transition duration-200 ${
        open ? "rotate-180" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19a7 7 0 0 1 14 0" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M3 11h18" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function MenuItem({
  href,
  children,
  onNavigate,
  active,
  icon,
}: {
  href: string;
  children: ReactNode;
  onNavigate: () => void;
  active?: boolean;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
        active
          ? "bg-[#f6f1e7] font-medium text-[#e24a1b]"
          : "text-[#3d342e] hover:bg-[#f6f1e7] hover:text-[#1a120e]"
      }`}
    >
      <span className={active ? "text-[#e24a1b]" : "text-[#8a7d72]"}>
        {icon}
      </span>
      {children}
    </Link>
  );
}

function AccountMenu({ pathname }: { pathname: string | null }) {
  const router = useRouter();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [displayName, setDisplayName] = useState<string>();
  const [initials, setInitials] = useState("·");

  useEffect(() => {
    let cancelled = false;

    apiFetch("/me")
      .then(async (response) => {
        if (!response.ok) return;
        const user = userSchema.parse(await response.json());
        if (cancelled) return;
        setDisplayName(`${user.firstName} ${user.lastName}`);
        setInitials(
          `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase(),
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function onLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex h-9 items-center gap-2 rounded-full border px-2.5 pr-3 text-[13px] font-medium transition ${
          open
            ? "border-[#1a120e] bg-[#1a120e] text-[#f6f1e7]"
            : "border-[#e6dfd4] bg-white/80 text-[#1a120e] hover:border-[#1a120e]/25"
        }`}
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold tracking-wide ${
            open ? "bg-[#f6f1e7]/15" : "bg-[#f6f1e7] text-[#e24a1b]"
          }`}
        >
          {initials}
        </span>
        <span className="hidden max-w-[8rem] truncate sm:inline">
          {displayName ?? "Compte"}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[#efe8dc] bg-white shadow-[0_20px_50px_rgba(26,18,14,0.12)]"
        >
          <div className="flex items-center gap-3 border-b border-[#efe8dc] px-4 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1a120e] text-xs font-semibold tracking-wide text-[#f6f1e7]">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-[#1a120e]">
                {displayName ?? "Mon compte"}
              </p>
              <Link
                href="/profil"
                onClick={() => setOpen(false)}
                className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#e24a1b] transition hover:text-[#c73d14]"
              >
                <UserIcon />
                Voir mon profil
              </Link>
            </div>
          </div>

          <div className="px-2 py-2">
            <p className="px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#a3988d]">
              Organisateur
            </p>
            <MenuItem
              href="/mes-evenements"
              active={isActive(pathname, "/mes-evenements")}
              onNavigate={() => setOpen(false)}
              icon={<CalendarIcon />}
            >
              Mes événements
            </MenuItem>
            <MenuItem
              href="/evenements/nouveau"
              active={isActive(pathname, "/evenements/nouveau")}
              onNavigate={() => setOpen(false)}
              icon={<PlusIcon />}
            >
              Créer un événement
            </MenuItem>
          </div>

          <div className="border-t border-[#efe8dc] px-2 py-2">
            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={() => void onLogout()}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#c2410c] transition hover:bg-[#fde8e4] disabled:opacity-60"
            >
              <LogoutIcon />
              {loggingOut ? "Déconnexion…" : "Se déconnecter"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function NavLinks({ pathname }: { pathname: string | null }) {
  const status = useSession();
  const isAuthenticated = status === "authenticated";
  const catalogueActive = isActive(pathname, "/catalogue");

  return (
    <div className="flex items-center gap-5 sm:gap-7">
      <Link
        href="/catalogue"
        aria-current={catalogueActive ? "page" : undefined}
        className={`relative pb-0.5 text-[13px] font-medium transition ${
          catalogueActive
            ? "text-[#1a120e]"
            : "text-[#6d6258] hover:text-[#1a120e]"
        }`}
      >
        Catalogue
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-[#e24a1b] transition duration-300 ${
            catalogueActive ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </Link>

      {isAuthenticated ? (
        <AccountMenu pathname={pathname} />
      ) : (
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/inscription"
            className="text-[13px] font-medium text-[#6d6258] transition hover:text-[#1a120e]"
          >
            Inscription
          </Link>
          <Link
            href="/connexion"
            className="inline-flex h-9 items-center rounded-full bg-[#1a120e] px-4 text-[13px] font-medium text-[#f6f1e7] transition hover:bg-[#e24a1b]"
          >
            Connexion
          </Link>
        </div>
      )}
    </div>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

export default function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(26,18,14,0.06)] bg-[#f6f1e7]/80 backdrop-blur-xl">
      <nav
        className="mx-auto flex h-[4.25rem] w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-12"
        aria-label="Navigation principale"
      >
        <Link href="/" className="group flex shrink-0 items-baseline gap-2">
          <span className="text-[15px] font-semibold tracking-tight text-[#1a120e] transition group-hover:text-[#e24a1b]">
            EventHub
          </span>
          <span
            aria-hidden="true"
            className="hidden h-1.5 w-1.5 rounded-full bg-[#e24a1b] sm:block"
          />
        </Link>

        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
