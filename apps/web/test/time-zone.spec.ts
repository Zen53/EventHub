import { describe, expect, test } from "vitest";
import { withTimeZone } from "./time-zone";

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
// Nom canonique selon ICU (Asia/Kolkata y devient Asia/Calcutta).
const canonical = (tz: string | undefined) =>
  new Intl.DateTimeFormat(undefined, { timeZone: tz }).resolvedOptions()
    .timeZone;
// 18 h UTC le 5 décembre 2026 : 3 h le lendemain à Tokyo (UTC+9).
const instant = new Date("2026-12-05T18:00:00Z");
// Fuseau de lancement : Europe/Paris, sauf TZ=... en ligne de commande.
const initialTimeZone = process.env.TZ;

describe("fuseau horaire des tests", () => {
  test("est fixé, et Intl le suit", () => {
    expect(initialTimeZone).toBeTruthy();
    expect(timeZone()).toBe(canonical(initialTimeZone));
  });

  describe("avec withTimeZone", () => {
    withTimeZone("Asia/Tokyo");

    test("Date et Intl suivent le fuseau demandé", () => {
      expect(timeZone()).toBe("Asia/Tokyo");
      expect(instant.getDate()).toBe(6);
      expect(instant.getHours()).toBe(3);
    });
  });

  test("le fuseau de départ revient après le describe", () => {
    expect(process.env.TZ).toBe(initialTimeZone);
    expect(timeZone()).toBe(canonical(initialTimeZone));
  });
});
