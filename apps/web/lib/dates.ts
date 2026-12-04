/**
 * Dates saisies et affichées dans le fuseau du navigateur ; l'API ne parle
 * qu'en UTC (ISO 8601).
 */

const localInputPattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/;

/**
 * Valeur d'un `<input type="datetime-local">` (heure locale du navigateur)
 * vers une date ISO 8601 en UTC, par exemple "2026-12-05T19:30" à Paris en
 * hiver vers "2026-12-05T18:30:00.000Z".
 *
 * Renvoie `null` si la valeur est invalide ou si l'heure n'existe pas dans le
 * fuseau du navigateur (passage à l'heure d'été : 02h30 le 28/03/2027 à Paris).
 */
export function localInputToUtcIso(value: string): string | null {
  const match = localInputPattern.exec(value);
  if (!match) return null;

  const [, year, month, day, hours, minutes] = match.map(Number);
  const date = new Date(year, month - 1, day, hours, minutes);

  // Une heure sautée par le changement d'heure est décalée par le moteur JS :
  // on la refuse plutôt que d'enregistrer une autre heure que celle saisie.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hours ||
    date.getMinutes() !== minutes
  ) {
    return null;
  }

  return date.toISOString();
}

/** Date vers la valeur d'un `<input type="datetime-local">`, à la minute, en heure locale. */
export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** Fuseau du navigateur, par exemple "heure d’Europe centrale (Europe/Paris)". */
export function browserTimeZoneLabel(): string {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const name = new Intl.DateTimeFormat("fr-FR", { timeZoneName: "longGeneric" })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")?.value;
  // Sans nom lisible, Intl renvoie un décalage ("UTC+00:00") : l'identifiant suffit.
  return name && !/^(UTC|GMT)/.test(name) ? `${name} (${timeZone})` : timeZone;
}

/** Formats d'affichage d'une date d'événement, en français. */
export const eventDateFormats = {
  dayNumber: { options: { day: "numeric" } },
  monthShort: { options: { month: "short" }, compact: true },
  longDate: {
    options: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  },
  time: { options: { hour: "2-digit", minute: "2-digit" } },
} satisfies Record<
  string,
  { options: Intl.DateTimeFormatOptions; compact?: boolean }
>;

export type EventDateFormat = keyof typeof eventDateFormats;

/**
 * Formate une date ISO dans le fuseau de l'environnement qui l'exécute.
 * `compact` : "déc." devient "DÉC".
 */
export function formatEventDate(iso: string, format: EventDateFormat): string {
  const spec: { options: Intl.DateTimeFormatOptions; compact?: boolean } =
    eventDateFormats[format];
  const text = new Date(iso).toLocaleString("fr-FR", spec.options);
  return spec.compact ? text.replace(".", "").toUpperCase() : text;
}
