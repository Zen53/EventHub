import CreateEventForm from "@/components/CreateEventForm";
import type { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: "Créer un événement · EventHub",
  description: "Publie un nouvel événement sur EventHub.",
};

export default function NewEventPage() {
  return (
    <main className="min-h-dvh flex-1 bg-[#f6f1e7] px-6 py-14 text-[#1a120e] sm:px-12">
      <p className="text-xs font-medium tracking-[0.28em] text-[#e24a1b]">
        EVENTHUB
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
        Créer un événement
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-[#6d6258]">
        Décris ta soirée : elle sera publiée dans le catalogue dès sa création.
      </p>
      <CreateEventForm />
    </main>
  );
}
