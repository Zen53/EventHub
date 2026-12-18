"use client";

import { useEffect, useId } from "react";

type DeleteEventModalProps = {
  eventTitle: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteEventModal({
  eventTitle,
  onClose,
  onConfirm,
}: DeleteEventModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Fermer"
        className="absolute inset-0 bg-[#1a120e]/55 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative z-10 w-full max-w-md rounded-2xl border border-[#e6dfd4] bg-[#f6f1e7] p-6 shadow-[0_24px_80px_rgba(26,18,14,0.28)] sm:p-7"
      >
        <div>
          <p className="text-xs font-medium tracking-[0.28em] text-[#c2410c]">
            ZONE SENSIBLE
          </p>
          <h2
            id={titleId}
            className="mt-2 text-2xl font-semibold tracking-tight text-[#1a120e]"
          >
            Supprimer cet événement ?
          </h2>
          <p
            id={descriptionId}
            className="mt-3 text-sm leading-6 text-[#6d6258]"
          >
            Tu es sur le point de supprimer{" "}
            <span className="font-semibold text-[#1a120e]">{eventTitle}</span>.
            Toutes les réservations associées seront également supprimées. Cette
            action est définitive.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-xl border border-[#e6dfd4] bg-white text-sm font-semibold text-[#1a120e] transition hover:border-[#e24a1b]"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 flex-1 rounded-xl bg-[#c2410c] text-sm font-semibold text-white transition hover:bg-[#9a3412]"
          >
            Confirmer la suppression
          </button>
        </div>
      </div>
    </div>
  );
}
