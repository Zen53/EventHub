import LocalDateTime from "@/components/LocalDateTime";
import { getEventById } from "@/lib/events";
import { type EventStatus, type EventType } from "@eventhub/schemas";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;

const typeLabels: Record<EventType, string> = {
  concert: "Concert",
  theatre: "Théâtre",
  sport: "Sport",
  conference: "Conférence",
  festival: "Festival",
  other: "Autre",
};

const statusLabels: Record<EventStatus, string> = {
  published: "Publié",
  cancelled: "Annulé",
};

function ArrowLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const event = await getEventById(id);
    if (!event) {
      return { title: "Événement introuvable · EventHub" };
    }
    return {
      title: `${event.title} · EventHub`,
      description: event.description,
    };
  } catch {
    return { title: "Événement · EventHub" };
  }
}

export default async function EventPage({ params }: PageProps) {
  const { id } = await params;

  let event;
  try {
    event = await getEventById(id);
  } catch {
    return (
      <main className="min-h-dvh flex-1 bg-[#f6f1e7] px-6 py-14 text-[#1a120e] sm:px-12">
        <p className="text-xs font-medium tracking-[0.28em] text-[#e24a1b]">
          EVENTHUB
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
          Événement
        </h1>
        <p className="mt-6 max-w-md rounded-2xl bg-[#fde8e4] px-4 py-3 text-sm text-[#c2410c]">
          Impossible de charger cet événement pour le moment.
        </p>
        <Link
          href="/catalogue"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#e24a1b]"
        >
          <ArrowLeftIcon />
          Retour au catalogue
        </Link>
      </main>
    );
  }

  if (!event) {
    notFound();
  }

  const isCancelled = event.status === "cancelled";
  const organizerName = `${event.organizer.firstName} ${event.organizer.lastName}`;
  const locationCityAlreadyInAddress = event.location.address
    .toLowerCase()
    .includes(event.location.city.toLowerCase());

  return (
    <main className="min-h-dvh flex-1 bg-[#f6f1e7] text-[#1a120e]">
      <section className="relative overflow-hidden bg-[#1a120e]">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt=""
            className={`h-[min(34vh,280px)] w-full object-cover sm:h-[min(38vh,320px)] ${
              isCancelled ? "grayscale contrast-75 brightness-75" : ""
            }`}
          />
        ) : (
          <div className="relative h-[min(34vh,280px)] w-full overflow-hidden sm:h-[min(38vh,320px)]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#3a2a22_0%,#1a120e_55%)]" />
            <div className="pointer-events-none absolute -top-16 right-[-10%] h-56 w-56 rounded-full bg-[#e24a1b]/25 blur-3xl" />
            <div className="pointer-events-none absolute bottom-[-30%] left-[-5%] h-48 w-48 rounded-full bg-[#f3d7a1]/18 blur-3xl" />
          </div>
        )}
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a120e] via-[#1a120e]/50 to-[#1a120e]/10 ${
            isCancelled ? "from-[#1a120e] via-[#1a120e]/70 to-[#c2410c]/25" : ""
          }`}
        />

        <div className="absolute inset-x-0 bottom-0 px-4 pb-6 sm:px-8 sm:pb-8 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-medium tracking-[0.28em] text-[#f3d7a1]">
                {typeLabels[event.type].toUpperCase()}
              </p>
              {isCancelled ? (
                <span className="rounded-md bg-[#c2410c] px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-white">
                  ANNULÉ
                </span>
              ) : null}
            </div>
            <div className="mt-2 h-px w-14 bg-[#e24a1b]" />
            <h1
              className={`mt-3 max-w-4xl text-3xl font-semibold tracking-tight text-[#f6f1e7] sm:text-4xl lg:text-5xl ${
                isCancelled ? "opacity-80" : ""
              }`}
            >
              {event.title}
            </h1>
          </div>
        </div>
      </section>

      {isCancelled ? (
        <div
          role="alert"
          className="border-b-2 border-[#c2410c] bg-[#c2410c] px-4 py-4 sm:px-8 lg:px-12 xl:px-16"
        >
          <div className="mx-auto flex w-full max-w-7xl items-start gap-3 text-white sm:items-center">
            <AlertIcon />
            <div>
              <p className="text-sm font-bold tracking-wide sm:text-base">
                Événement annulé
              </p>
              <p className="mt-0.5 text-sm text-white/90">
                Cet événement n’aura pas lieu. La billetterie est fermée.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <section className="px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 md:gap-10 lg:flex-row lg:items-start lg:gap-12 xl:gap-16">
          <div className="min-w-0 flex-1">
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6d6258] transition hover:text-[#e24a1b]"
            >
              <ArrowLeftIcon />
              Retour au catalogue
            </Link>

            <div className="mt-8">
              <p className="text-xs font-medium tracking-[0.28em] text-[#e24a1b]">
                À PROPOS
              </p>
              <div className="mt-2 h-px w-14 bg-[#e24a1b]" />
              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Description
              </h2>
              <p className="mt-5 w-full whitespace-pre-wrap text-base leading-8 text-[#6d6258]">
                {event.description}
              </p>
            </div>
          </div>

          <aside className="w-full shrink-0 md:max-w-md md:self-center lg:sticky lg:top-10 lg:max-w-none lg:w-[24rem] lg:self-start xl:w-[26rem]">
            <div
              className={`overflow-hidden rounded-2xl border bg-white text-[#1a120e] shadow-[0_14px_36px_rgba(26,18,14,0.08)] ${
                isCancelled ? "border-[#f5c2b3]" : "border-[#efe8dc]"
              }`}
            >
              {isCancelled ? (
                <div className="bg-[#c2410c] px-5 py-3 text-center sm:px-6">
                  <p className="text-xs font-bold tracking-[0.2em] text-white">
                    ÉVÉNEMENT ANNULÉ
                  </p>
                </div>
              ) : null}

              <div className="px-5 pt-5 pb-4 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-medium tracking-[0.28em] text-[#e24a1b]">
                    INFOS PRATIQUES
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] ${
                      isCancelled
                        ? "bg-[#fde8e4] text-[#c2410c]"
                        : "bg-[#e8f5ee] text-[#1f6b3a]"
                    }`}
                  >
                    {statusLabels[event.status].toUpperCase()}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex min-w-16 flex-col items-center rounded-2xl bg-[#f6f1e7] px-3 py-3">
                    <LocalDateTime
                      iso={event.startsAt}
                      format="dayNumber"
                      className="text-2xl font-semibold leading-none"
                    />
                    <LocalDateTime
                      iso={event.startsAt}
                      format="monthShort"
                      className="mt-1.5 text-[10px] font-medium tracking-[0.16em] text-[#e24a1b]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold tracking-tight capitalize">
                      <LocalDateTime iso={event.startsAt} format="longDate" />
                    </p>
                    <p className="mt-1.5 text-sm text-[#6d6258]">
                      <LocalDateTime iso={event.startsAt} format="time" />
                      {event.endsAt ? (
                        <>
                          {" "}
                          → <LocalDateTime iso={event.endsAt} format="time" />
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="mx-5 border-t border-dashed border-[#e6dfd4] sm:mx-6"
              />

              <div className="space-y-5 px-5 py-5 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#8a7d72]">
                    LIEU
                  </p>
                  <p className="mt-2 text-base font-medium tracking-tight">
                    {event.location.name}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#6d6258]">
                    {event.location.address}
                    {locationCityAlreadyInAddress ? null : (
                      <>
                        <br />
                        {event.location.city}
                      </>
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#8a7d72]">
                    ORGANISATEUR
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <p className="text-sm font-semibold tracking-tight">
                      {organizerName}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`border-t px-5 py-5 sm:px-6 ${
                  isCancelled
                    ? "border-[#f5c2b3] bg-[#fde8e4]"
                    : "border-[#efe8dc] bg-[#faf7f1]"
                }`}
              >
                {isCancelled ? (
                  <>
                    <div className="flex h-12 w-full items-center justify-center rounded-xl border border-[#c2410c]/30 bg-white text-sm font-semibold text-[#c2410c]">
                      Réservation impossible
                    </div>
                    <p className="mt-3 text-center text-[11px] leading-5 text-[#c2410c]/80">
                      Cet événement a été annulé par l’organisateur
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled
                      className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-[#e24a1b] text-sm font-semibold text-white opacity-50"
                    >
                      Réserver bientôt
                    </button>
                    <p className="mt-3 text-center text-[11px] leading-5 text-[#8a7d72]">
                      La billetterie ouvre bientôt
                    </p>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
