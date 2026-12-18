"use client";

import DeleteEventModal from "@/components/DeleteEventModal";
import MyEventCard from "@/components/MyEventCard";
import { apiFetch } from "@/lib/auth";
import { isEventsListResponse, type EventSummary } from "@/lib/events";
import { eventStatuses, userSchema, type EventStatus } from "@eventhub/schemas";
import Link from "next/link";
import { useEffect, useState } from "react";

const PAGE_SIZE = 12;

function isEventStatus(value: unknown): value is EventStatus {
  return (
    typeof value === "string" &&
    (eventStatuses as readonly string[]).includes(value)
  );
}

type MyEventItem = EventSummary & {
  status: EventStatus;
  seatsTotal: number | null;
};

export default function MyEventsList() {
  const [page, setPage] = useState(1);
  const [userId, setUserId] = useState<string>();
  const [events, setEvents] = useState<MyEventItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [eventToDelete, setEventToDelete] = useState<MyEventItem>();

  useEffect(() => {
    let cancelled = false;

    apiFetch("/me")
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const user = userSchema.parse(await response.json());
        if (!cancelled) setUserId(user.id);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Impossible de charger tes événements.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function loadEvents() {
      setLoading(true);
      setError(undefined);

      try {
        const response = await fetch(
          `/events?user_id=${encodeURIComponent(userId!)}&page=${page}&limit=${PAGE_SIZE}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          setEvents([]);
          setTotal(0);
          setError("Impossible de charger tes événements.");
          return;
        }

        const json: unknown = await response.json();
        if (!isEventsListResponse(json)) {
          setEvents([]);
          setTotal(0);
          setError("Impossible de charger tes événements.");
          return;
        }

        setEvents(
          json.data.map((event) => {
            const raw = event as EventSummary & {
              status?: unknown;
              seatsTotal?: unknown;
              totalCapacity?: unknown;
            };
            const seatsCandidate =
              typeof raw.seatsTotal === "number"
                ? raw.seatsTotal
                : typeof raw.totalCapacity === "number"
                  ? raw.totalCapacity
                  : null;

            return {
              id: event.id,
              title: event.title,
              startsAt: event.startsAt,
              city: event.city,
              imageUrl: event.imageUrl ?? null,
              status: isEventStatus(raw.status) ? raw.status : "published",
              seatsTotal: seatsCandidate,
            };
          }),
        );
        setTotal(json.meta.total);
      } catch {
        if (controller.signal.aborted) return;
        setEvents([]);
        setTotal(0);
        setError("Impossible de charger tes événements.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadEvents();
    return () => controller.abort();
  }, [userId, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (loading) {
    return (
      <p className="mt-10 text-sm text-[#6d6258]">Chargement de tes soirées…</p>
    );
  }

  if (error) {
    return (
      <p className="mt-10 rounded-2xl bg-[#fde8e4] px-4 py-3 text-sm text-[#c2410c]">
        {error}
      </p>
    );
  }

  if (events.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-[#e6dfd4] bg-white px-6 py-10 text-center">
        <p className="text-sm text-[#6d6258]">
          Tu n&apos;as pas encore d&apos;événement.
        </p>
        <Link
          href="/evenements/nouveau"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#e24a1b] px-5 text-sm font-semibold text-white transition hover:bg-[#c73d14]"
        >
          Créer un événement
        </Link>
      </div>
    );
  }

  return (
    <div>
      <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {events.map((event) => (
          <li key={event.id} className="min-w-0">
            <MyEventCard
              event={event}
              onDelete={() => setEventToDelete(event)}
            />
          </li>
        ))}
      </ul>

      <nav
        className="mt-10 flex flex-col items-stretch gap-3 border-t border-[#1a120e]/10 pt-8 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Pagination de mes événements"
      >
        <p className="order-first text-center text-sm text-[#6d6258] sm:order-none sm:text-left">
          {total} événement{total > 1 ? "s" : ""}
          <span className="mx-2 text-[#e6dfd4]">·</span>
          Page{" "}
          <span className="font-medium text-[#1a120e]">{page}</span> /{" "}
          {totalPages}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="h-11 rounded-xl border border-[#e6dfd4] bg-white px-4 text-sm font-medium text-[#1a120e] transition hover:border-[#e24a1b] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-28"
          >
            Précédent
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            className="h-11 rounded-xl bg-[#e24a1b] px-4 text-sm font-semibold text-white transition hover:bg-[#c73d14] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-28"
          >
            Suivant
          </button>
        </div>
      </nav>

      {eventToDelete ? (
        <DeleteEventModal
          eventTitle={eventToDelete.title}
          onClose={() => setEventToDelete(undefined)}
          onConfirm={() => setEventToDelete(undefined)}
        />
      ) : null}
    </div>
  );
}
