"use client";

import {
  eventDateFormats,
  formatEventDate,
  type EventDateFormat,
} from "@/lib/dates";
import { useId, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Affiche une date d'événement dans le fuseau du navigateur.
 *
 * Le serveur (en UTC) ne connaît pas le fuseau du visiteur. Au premier
 * chargement, un script en ligne réécrit le texte avant que la page ne
 * s'affiche, et `suppressHydrationWarning` évite l'erreur d'hydratation que
 * cette réécriture provoquerait. Lors d'une navigation côté client, le
 * composant est rendu directement dans le navigateur, avec le bon fuseau, et
 * le script n'est pas rendu (React n'exécute pas les scripts qu'il insère).
 */
export default function LocalDateTime({
  iso,
  format,
  className,
}: {
  iso: string;
  format: EventDateFormat;
  className?: string;
}) {
  const id = useId();
  const serverRendered = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );

  const { options, compact = false } = eventDateFormats[format] as {
    options: Intl.DateTimeFormatOptions;
    compact?: boolean;
  };
  // JSON échappé pour un contenu de <script> : pas de "</script>" possible.
  const json = (value: unknown) =>
    JSON.stringify(value).replace(/</g, "\\u003c");
  const script =
    `(function(){var e=document.getElementById(${json(id)});if(!e)return;` +
    `var t=new Date(${json(iso)}).toLocaleString("fr-FR",${json(options)});` +
    (compact ? `t=t.replace(".","").toUpperCase();` : "") +
    `e.textContent=t})()`;

  return (
    <>
      <time
        id={id}
        dateTime={iso}
        className={className}
        suppressHydrationWarning
      >
        {formatEventDate(iso, format)}
      </time>
      {serverRendered ? (
        <script dangerouslySetInnerHTML={{ __html: script }} />
      ) : null}
    </>
  );
}
