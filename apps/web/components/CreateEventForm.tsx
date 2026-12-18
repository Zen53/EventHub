"use client";

import { apiFetch } from "@/lib/auth";
import {
  browserTimeZoneLabel,
  localInputToUtcIso,
  toLocalInputValue,
} from "@/lib/dates";
import {
  createEventBodySchema,
  createEventResponseSchema,
  type ErrorCode,
  errorResponseSchema,
  type EventType,
  eventTypes,
} from "@eventhub/schemas";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";

/** Noms des champs = chemins renvoyés par l'API dans `details[].field`. */
const fields = [
  "title",
  "type",
  "description",
  "imageUrl",
  "startsAt",
  "endsAt",
  "location.name",
  "location.address",
  "location.city",
] as const;

type Field = (typeof fields)[number];
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const isField = (value: unknown): value is Field =>
  fields.includes(value as Field);

const fieldId = (name: Field) => `event-${name.replace(".", "-")}`;

const emptyValues: Values = {
  title: "",
  type: "",
  description: "",
  imageUrl: "",
  startsAt: "",
  endsAt: "",
  "location.name": "",
  "location.address": "",
  "location.city": "",
};

const typeLabels: Record<EventType, string> = {
  concert: "Concert",
  theatre: "Théâtre",
  sport: "Sport",
  conference: "Conférence",
  festival: "Festival",
  other: "Autre",
};

const genericError = "Impossible de publier ton événement pour le moment.";

const errorMessages: Partial<Record<ErrorCode, string>> = {
  UNAUTHORIZED: "Ta session a expiré. Reconnecte-toi pour continuer.",
};

const nonexistentTime =
  "Cette heure n'existe pas dans ton fuseau horaire (changement d'heure).";

function firstErrors(
  entries: Iterable<{ field: string; message: string }>,
): Errors {
  const errors: Errors = {};
  for (const { field, message } of entries) {
    if (isField(field) && errors[field] === undefined) errors[field] = message;
  }
  return errors;
}

/** Création d'un événement avec POST /events (EV-100). */
export default function CreateEventForm() {
  const router = useRouter();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  // Verrou synchrone : deux clics dans le même cycle voient encore
  // `submitting` à false, la ref, elle, change immédiatement.
  const submittingRef = useRef(false);

  function setSubmittingState(value: boolean) {
    submittingRef.current = value;
    setSubmitting(value);
  }

  // Formulaire rendu seulement dans le navigateur (page protégée) : le fuseau
  // et l'heure courante sont bien ceux du visiteur.
  const [timeZoneLabel] = useState(browserTimeZoneLabel);
  const now = toLocalInputValue(new Date());

  /** Corps de POST /events, ou les erreurs à afficher. */
  function buildBody(): { body?: unknown; errors: Errors } {
    const errors: Errors = {};

    const startsAt = values.startsAt
      ? localInputToUtcIso(values.startsAt)
      : undefined;
    if (startsAt === null) errors.startsAt = nonexistentTime;

    const endsAt = values.endsAt ? localInputToUtcIso(values.endsAt) : null;
    if (values.endsAt && endsAt === null) errors.endsAt = nonexistentTime;

    const imageUrl = values.imageUrl.trim();
    const body = {
      title: values.title,
      description: values.description,
      type: values.type || undefined,
      startsAt: startsAt ?? undefined,
      endsAt: endsAt ?? null,
      location: {
        name: values["location.name"],
        address: values["location.address"],
        city: values["location.city"],
      },
      ...(imageUrl ? { imageUrl } : {}),
    };

    const result = createEventBodySchema.safeParse(body);
    if (!result.success) {
      const fromSchema = firstErrors(
        result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      );
      for (const field of fields) {
        errors[field] ??= fromSchema[field];
      }
    }
    if (!values.type) errors.type = "Choisis le type d'événement.";

    const hasErrors = Object.values(errors).some(Boolean);
    return hasErrors ? { errors } : { body, errors: {} };
  }

  function showErrors(next: Errors) {
    setErrors(next);
    const first = fields.find((field) => next[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    setFormError(undefined);

    const { body, errors: clientErrors } = buildBody();
    if (!body) {
      showErrors(clientErrors);
      return;
    }

    setErrors({});
    setSubmittingState(true);
    try {
      const response = await apiFetch("/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.status === 201) {
        const created = createEventResponseSchema.safeParse(
          await response.json().catch(() => null),
        );
        if (created.success) {
          // Le bouton reste désactivé jusqu'à l'arrivée sur la fiche.
          router.push(`/evenements/${created.data.id}`);
          return;
        }
        // Créé, mais réponse illisible : on renvoie vers la liste plutôt que
        // de laisser l'organisateur publier un doublon.
        router.push("/mes-evenements");
        return;
      }

      const payload = errorResponseSchema.safeParse(
        await response.json().catch(() => null),
      );
      if (!payload.success) {
        setFormError(genericError);
        setSubmittingState(false);
        return;
      }

      const { code, details } = payload.data.error;
      const fromApi = firstErrors(details ?? []);
      if (Object.keys(fromApi).length > 0) {
        showErrors(fromApi);
      } else {
        setFormError(errorMessages[code] ?? genericError);
      }
      setSubmittingState(false);
    } catch {
      setFormError(genericError);
      setSubmittingState(false);
    }
  }

  function update(name: Field, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError(undefined);
  }

  const inputClass = (name: Field) =>
    `rounded-xl border bg-white px-4 text-[#1a120e] outline-none transition focus:border-[#e24a1b] ${
      errors[name] ? "border-[#c2410c]" : "border-[#e6dfd4]"
    }`;

  const a11y = (name: Field, hint?: string) => ({
    id: fieldId(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby":
      errors[name] || hint ? `${fieldId(name)}-message` : undefined,
  });

  function field(
    name: Field,
    label: string,
    control: ReactNode,
    hint?: string,
    optional = false,
  ) {
    return (
      <div className="flex flex-col gap-1.5 text-sm">
        <label htmlFor={fieldId(name)} className="font-medium text-[#1a120e]">
          {label}
          {optional ? (
            <span className="font-normal text-[#6d6258]"> (facultatif)</span>
          ) : null}
        </label>
        {control}
        {errors[name] ? (
          <span
            id={`${fieldId(name)}-message`}
            className="text-xs text-[#c2410c]"
          >
            {errors[name]}
          </span>
        ) : hint ? (
          <span
            id={`${fieldId(name)}-message`}
            className="text-xs text-[#6d6258]"
          >
            {hint}
          </span>
        ) : null}
      </div>
    );
  }

  function textInput(
    name: Field,
    label: string,
    options: {
      type?: "text" | "url";
      placeholder?: string;
      autoComplete?: string;
      hint?: string;
      optional?: boolean;
    } = {},
  ) {
    return field(
      name,
      label,
      <input
        {...a11y(name, options.hint)}
        type={options.type ?? "text"}
        placeholder={options.placeholder}
        autoComplete={options.autoComplete ?? "off"}
        value={values[name]}
        onChange={(event) => update(name, event.target.value)}
        className={`h-12 ${inputClass(name)}`}
      />,
      options.hint,
      options.optional,
    );
  }

  function dateInput(name: "startsAt" | "endsAt", label: string, min: string) {
    return field(
      name,
      label,
      <input
        {...a11y(name)}
        type="datetime-local"
        min={min}
        value={values[name]}
        onChange={(event) => update(name, event.target.value)}
        className={`h-12 ${inputClass(name)}`}
      />,
      undefined,
      name === "endsAt",
    );
  }

  function section(title: string, children: ReactNode, footer?: ReactNode) {
    return (
      <fieldset className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-[0_14px_36px_rgba(26,18,14,0.08)] sm:p-6">
        <legend className="float-left mb-1 text-xs font-medium tracking-[0.28em] text-[#e24a1b]">
          {title}
        </legend>
        {children}
        {footer}
      </fieldset>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mt-10 flex max-w-2xl flex-col gap-6"
    >
      {section(
        "L'ÉVÉNEMENT",
        <>
          {textInput("title", "Titre", { placeholder: "Concert de jazz" })}
          {field(
            "type",
            "Type",
            <select
              {...a11y("type")}
              value={values.type}
              onChange={(event) => update("type", event.target.value)}
              className={`h-12 ${inputClass("type")}`}
            >
              <option value="" disabled>
                Choisis un type
              </option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {typeLabels[type]}
                </option>
              ))}
            </select>,
          )}
          {field(
            "description",
            "Description",
            <textarea
              {...a11y("description", "Entre 10 et 5000 caractères.")}
              rows={5}
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              className={`py-3 leading-6 ${inputClass("description")}`}
            />,
            "Entre 10 et 5000 caractères.",
          )}
          {textInput("imageUrl", "Image", {
            type: "url",
            placeholder: "https://exemple.fr/affiche.jpg",
            hint: "Adresse http(s) d'une image en ligne.",
            optional: true,
          })}
        </>,
      )}

      {section(
        "QUAND",
        <div className="grid gap-4 sm:grid-cols-2">
          {dateInput("startsAt", "Début", now)}
          {dateInput("endsAt", "Fin", values.startsAt || now)}
        </div>,
        <p className="text-xs text-[#6d6258]">
          Heures dans ton fuseau horaire : {timeZoneLabel}.
        </p>,
      )}

      {section(
        "OÙ",
        <>
          {textInput("location.name", "Nom du lieu", {
            placeholder: "Salle Molière",
          })}
          {textInput("location.address", "Adresse", {
            placeholder: "18 quai de Bondy",
            autoComplete: "street-address",
          })}
          {textInput("location.city", "Ville", {
            placeholder: "Lyon",
            autoComplete: "address-level2",
          })}
        </>,
      )}

      {formError ? (
        <p
          role="alert"
          className="rounded-2xl bg-[#fde8e4] px-4 py-3 text-sm text-[#c2410c]"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/mes-evenements"
          className="flex h-12 items-center justify-center rounded-xl border border-[#e6dfd4] bg-white px-5 text-sm font-medium text-[#1a120e] transition hover:border-[#e24a1b]"
        >
          Annuler
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="h-12 rounded-xl bg-[#e24a1b] px-6 text-sm font-semibold text-white transition hover:bg-[#c73d14] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Publication…" : "Publier l'événement"}
        </button>
      </div>
    </form>
  );
}
