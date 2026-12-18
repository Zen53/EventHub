"use client";

import LocalDateTime from "@/components/LocalDateTime";
import type { EventStatus } from "@eventhub/schemas";
import Link from "next/link";

export type MyEventCardEvent = {
  id: string;
  title: string;
  startsAt: string;
  city: string;
  imageUrl: string | null;
  status: EventStatus;
  seatsTotal: number | null;
};

const statusLabels: Record<EventStatus, string> = {
  published: "Publié",
  cancelled: "Annulé",
};

function formatSeats(seatsTotal: number | null): string {
  if (seatsTotal == null) return "Bientôt";
  if (seatsTotal === 0) return "0 place";
  if (seatsTotal === 1) return "1 place";
  return `${seatsTotal} places`;
}

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export default function MyEventCard({
  event,
  onDelete,
  onEdit,
}: {
  event: MyEventCardEvent;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const isCancelled = event.status === "cancelled";
  const hasActions = Boolean(onDelete || onEdit);

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] bg-white text-[#1a120e] shadow-[0_16px_40px_rgba(26,18,14,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_56px_rgba(26,18,14,0.16)] ${
        isCancelled ? "ring-2 ring-[#f5c2b3]" : "ring-1 ring-[#efe8dc]"
      }`}
    >
      <Link
        href={`/evenements/${event.id}`}
        className="relative aspect-[16/10] overflow-hidden bg-[#1a120e] sm:aspect-[3/2]"
        aria-label={event.title}
      >
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt=""
            className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06] ${
              isCancelled ? "grayscale brightness-75" : ""
            }`}
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_30%_20%,#3a2a22_0%,#1a120e_60%)]">
            <div className="pointer-events-none absolute -top-8 right-[-18%] h-36 w-36 rounded-full bg-[#e24a1b]/28 blur-3xl" />
            <div className="pointer-events-none absolute bottom-[-12%] left-[-12%] h-32 w-32 rounded-full bg-[#f3d7a1]/18 blur-3xl" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a120e]/70 via-[#1a120e]/15 to-transparent" />

        <div className="absolute top-3 left-3">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] shadow-[0_8px_18px_rgba(26,18,14,0.18)] ${
              isCancelled
                ? "bg-[#c2410c] text-white"
                : "bg-[#f6f1e7]/95 text-[#1f6b3a]"
            }`}
          >
            {statusLabels[event.status].toUpperCase()}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex min-w-12 flex-col items-center rounded-2xl bg-[#f6f1e7] px-2.5 py-2 text-[#1a120e] shadow-[0_10px_24px_rgba(26,18,14,0.22)]">
          <LocalDateTime
            iso={event.startsAt}
            format="dayNumber"
            className="text-lg font-semibold leading-none"
          />
          <LocalDateTime
            iso={event.startsAt}
            format="monthShort"
            className="mt-1 text-[9px] font-semibold tracking-[0.16em] text-[#e24a1b]"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 px-3.5 pb-2.5">
          <p className="text-[10px] font-medium tracking-[0.28em] text-[#f3d7a1]">
            {event.city.toUpperCase()}
          </p>
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-3.5 pt-3 sm:px-4">
        <Link href={`/evenements/${event.id}`} className="min-w-0">
          <div className="h-px w-9 bg-[#e24a1b] transition-all duration-300 group-hover:w-12" />
          <h2 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug tracking-tight sm:text-base">
            {event.title}
          </h2>
          <p className="mt-1.5 text-[11px] leading-4 text-[#6d6258] sm:text-xs">
            <LocalDateTime
              iso={event.startsAt}
              format="longDate"
              className="capitalize"
            />
            <span className="mx-1.5 text-[#e6dfd4]">·</span>
            <LocalDateTime
              iso={event.startsAt}
              format="time"
              className="font-medium text-[#1a120e]"
            />
          </p>
        </Link>

        <div
          className={`mt-auto flex items-end gap-3 border-t border-[#efe8dc] pt-2.5 pb-3.5 sm:pb-4 ${
            hasActions ? "justify-between" : ""
          }`}
        >
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-medium tracking-[0.2em] text-[#8a7d72]">
                LIEU
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold tracking-tight">
                {event.city}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-medium tracking-[0.2em] text-[#8a7d72]">
                PLACES
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold tracking-tight text-[#e24a1b]">
                {formatSeats(event.seatsTotal)}
              </p>
            </div>
          </div>

          {hasActions ? (
            <div className="flex shrink-0 items-center gap-1.5">
              {onEdit ? (
                <button
                  type="button"
                  aria-label={`Modifier ${event.title}`}
                  onClick={onEdit}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6dfd4] bg-[#faf7f1] text-[#6d6258] transition hover:border-[#1a120e]/25 hover:text-[#1a120e]"
                >
                  <PencilIcon />
                </button>
              ) : null}
              {onDelete ? (
                <button
                  type="button"
                  aria-label={`Supprimer ${event.title}`}
                  onClick={onDelete}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#f5c2b3] bg-[#fde8e4] text-[#c2410c] transition hover:border-[#c2410c] hover:bg-[#c2410c] hover:text-white"
                >
                  <TrashIcon />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
