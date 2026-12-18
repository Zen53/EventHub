import { describe, expect, test } from "vitest";
import { withTimeZone } from "@/test/time-zone";
import {
  browserTimeZoneLabel,
  formatEventDate,
  localInputToUtcIso,
  toLocalInputValue,
} from "./dates";

// Les valeurs attendues dépendent du fuseau : on le fixe pour tout le fichier,
// même si les tests sont lancés avec un autre TZ. Les describe imbriqués qui
// appellent withTimeZone() le remplacent pour leurs propres tests.
withTimeZone("Europe/Paris");

describe("localInputToUtcIso", () => {
  test("convertit l'heure de Paris en UTC, en hiver (UTC+1)", () => {
    expect(localInputToUtcIso("2026-12-05T19:30")).toBe(
      "2026-12-05T18:30:00.000Z",
    );
  });

  test("convertit l'heure de Paris en UTC, en été (UTC+2)", () => {
    expect(localInputToUtcIso("2026-07-14T21:00")).toBe(
      "2026-07-14T19:00:00.000Z",
    );
  });

  test("accepte les secondes que certains navigateurs ajoutent", () => {
    expect(localInputToUtcIso("2026-12-05T19:30:00")).toBe(
      "2026-12-05T18:30:00.000Z",
    );
  });

  test("refuse une heure sautée par le passage à l'heure d'été", () => {
    expect(localInputToUtcIso("2027-03-28T02:30")).toBeNull();
  });

  test.each(["", "pas une date", "2026-12-05", "2026-02-30T10:00"])(
    "refuse une valeur invalide : %j",
    (value) => {
      expect(localInputToUtcIso(value)).toBeNull();
    },
  );

  describe("dans un autre fuseau", () => {
    withTimeZone("America/New_York");

    test("utilise le fuseau du navigateur", () => {
      expect(localInputToUtcIso("2026-12-05T19:30")).toBe(
        "2026-12-06T00:30:00.000Z",
      );
    });
  });
});

describe("toLocalInputValue", () => {
  test("donne l'heure locale à la minute, au format datetime-local", () => {
    expect(toLocalInputValue(new Date("2026-12-05T18:30:45Z"))).toBe(
      "2026-12-05T19:30",
    );
  });

  test("est l'inverse de localInputToUtcIso", () => {
    const iso = localInputToUtcIso("2026-07-14T21:00");
    expect(toLocalInputValue(new Date(iso!))).toBe("2026-07-14T21:00");
  });
});

describe("formatEventDate", () => {
  const iso = "2026-12-05T18:30:00.000Z";

  test.each([
    ["dayNumber", "5"],
    ["monthShort", "DÉC"],
    ["longDate", "samedi 5 décembre 2026"],
    ["time", "19:30"],
  ] as const)("format %s : %s", (format, expected) => {
    expect(formatEventDate(iso, format)).toBe(expected);
  });

  describe("à Tokyo (UTC+9)", () => {
    withTimeZone("Asia/Tokyo");

    test("affiche le jour local, qui peut être le lendemain", () => {
      expect(formatEventDate(iso, "longDate")).toBe("dimanche 6 décembre 2026");
      expect(formatEventDate(iso, "time")).toBe("03:30");
    });
  });
});

describe("browserTimeZoneLabel", () => {
  test("donne un nom lisible suivi de l'identifiant du fuseau", () => {
    expect(browserTimeZoneLabel()).toMatch(/^heure .+ \(Europe\/Paris\)$/);
  });

  describe("en UTC", () => {
    withTimeZone("UTC");

    test("se limite à l'identifiant", () => {
      expect(browserTimeZoneLabel()).toBe("UTC");
    });
  });
});
