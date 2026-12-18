"use client";

import { eventTypes, type EventType } from "@eventhub/schemas";
import { useState } from "react";

export type CatalogueFilterValues = {
  type: EventType | "";
  date: string;
  city: string;
};

const typeLabels: Record<EventType, string> = {
  concert: "Concert",
  theatre: "Théâtre",
  sport: "Sport",
  conference: "Conférence",
  festival: "Festival",
  other: "Autre",
};

const emptyFilters: CatalogueFilterValues = {
  type: "",
  date: "",
  city: "",
};

const fieldClass =
  "h-12 w-full rounded-xl border border-[#e6dfd4] bg-white px-4 text-sm text-[#1a120e] outline-none transition placeholder:text-[#b3a79c] focus:border-[#e24a1b]";

type CatalogueFiltersProps = {
  /** Prêt pour EV-107 : le parent pourra réagir aux changements. */
  onChange?: (filters: CatalogueFilterValues) => void;
};

/** Barre de filtres du catalogue : catégorie, date, lieu (EV-106). */
export default function CatalogueFilters({ onChange }: CatalogueFiltersProps) {
  const [filters, setFilters] = useState<CatalogueFilterValues>(emptyFilters);

  function update<K extends keyof CatalogueFilterValues>(
    key: K,
    value: CatalogueFilterValues[K],
  ) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    onChange?.(next);
  }

  return (
    <section
      aria-label="Filtres du catalogue"
      className="mt-10 border-t border-[#1a120e]/10 pt-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.28em] text-[#e24a1b]">
            FILTRER
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#1a120e]">
            Affiner les soirées
          </h2>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm" htmlFor="filter-type">
          <span className="font-medium text-[#1a120e]">Catégorie</span>
          <select
            id="filter-type"
            name="type"
            value={filters.type}
            onChange={(event) =>
              update("type", event.target.value as EventType | "")
            }
            className={fieldClass}
          >
            <option value="">Toutes les catégories</option>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {typeLabels[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm" htmlFor="filter-date">
          <span className="font-medium text-[#1a120e]">Date</span>
          <input
            id="filter-date"
            name="date"
            type="date"
            value={filters.date}
            onChange={(event) => update("date", event.target.value)}
            className={fieldClass}
          />
        </label>

        <label
          className="flex flex-col gap-1.5 text-sm sm:col-span-2 lg:col-span-1"
          htmlFor="filter-city"
        >
          <span className="font-medium text-[#1a120e]">Lieu</span>
          <input
            id="filter-city"
            name="city"
            type="text"
            placeholder="Ville"
            autoComplete="address-level2"
            value={filters.city}
            onChange={(event) => update("city", event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>
    </section>
  );
}
