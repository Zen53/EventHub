import { describe, expect, it } from 'vitest';
import {
  eventIdParamsSchema,
  eventSchema,
  eventSummarySchema,
  eventsListResponseSchema,
  listEventsQuerySchema,
} from './event.js';

const summary = {
  id: '3f2a9c1e-7b4d-4e8a-9f10-2c5d6e7f8a90',
  title: 'Concert de jazz',
  startsAt: '2026-12-05T19:30:00Z',
  city: 'Lyon',
  imageUrl: 'https://exemple.fr/jazz.jpg',
  type: 'concert',
  status: 'published',
  minPriceCents: 2500,
};

const event = {
  id: '3f2a9c1e-7b4d-4e8a-9f10-2c5d6e7f8a90',
  title: 'Concert de jazz',
  description: 'Une soirée jazz avec le quartet de Lyon.',
  startsAt: '2026-12-05T19:30:00Z',
  endsAt: '2026-12-05T22:00:00Z',
  location: {
    name: 'Salle Molière',
    address: '18 quai de Bondy',
    city: 'Lyon',
  },
  imageUrl: 'https://exemple.fr/jazz.jpg',
  type: 'concert',
  status: 'published',
  organizer: {
    id: 'a1b2c3d4-0000-4000-8000-000000000001',
    firstName: 'Dalyll',
    lastName: 'Martin',
  },
  createdAt: '2026-11-13T10:00:00Z',
  updatedAt: '2026-11-13T10:00:00Z',
};

describe('event schemas', () => {
  describe('eventSchema', () => {
    it('accepts the contract Event', () => {
      expect(eventSchema.safeParse(event).success).toBe(true);
    });

    it('accepts a null endsAt and a null imageUrl', () => {
      expect(
        eventSchema.safeParse({ ...event, endsAt: null, imageUrl: null })
          .success,
      ).toBe(true);
    });

    it.each([
      { endsAt: undefined },
      { location: { name: 'Salle Molière', city: 'Lyon' } },
      { organizer: { id: 'not-a-uuid', firstName: 'D', lastName: 'M' } },
      { status: 'draft' },
    ])('rejects %j', (patch) => {
      expect(eventSchema.safeParse({ ...event, ...patch }).success).toBe(
        false,
      );
    });
  });

  describe('eventIdParamsSchema', () => {
    it('accepts a UUID', () => {
      expect(eventIdParamsSchema.parse({ id: event.id })).toEqual({
        id: event.id,
      });
    });

    it('rejects an id that is not a UUID', () => {
      const result = eventIdParamsSchema.safeParse({ id: 'abc' });
      expect(result.success).toBe(false);
      expect(result.error?.issues).toContainEqual(
        expect.objectContaining({
          path: ['id'],
          message: "L'identifiant de l'événement doit être un UUID.",
        }),
      );
    });
  });

  describe('eventSummarySchema', () => {
    it('accepts the contract EventSummary', () => {
      expect(eventSummarySchema.safeParse(summary).success).toBe(true);
    });

    it('accepts a null imageUrl and a free event', () => {
      expect(
        eventSummarySchema.safeParse({
          ...summary,
          imageUrl: null,
          minPriceCents: 0,
        }).success,
      ).toBe(true);
    });

    it.each([
      { id: 'not-a-uuid' },
      { startsAt: '05/12/2026' },
      { imageUrl: undefined },
      { type: 'opera' },
      { status: 'draft' },
      { minPriceCents: -1 },
      { minPriceCents: 12.5 },
    ])('rejects %j', (patch) => {
      expect(
        eventSummarySchema.safeParse({ ...summary, ...patch }).success,
      ).toBe(false);
    });
  });

  describe('listEventsQuerySchema', () => {
    it('defaults to page 1 and limit 20', () => {
      expect(listEventsQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    });

    it('coerces the query strings to integers', () => {
      expect(listEventsQuerySchema.parse({ page: '3', limit: '50' })).toEqual({
        page: 3,
        limit: 50,
      });
    });

    it('accepts a user_id to keep the events of one organizer', () => {
      const userId = 'a1b2c3d4-0000-4000-8000-000000000001';
      expect(listEventsQuerySchema.parse({ user_id: userId })).toEqual({
        page: 1,
        limit: 20,
        user_id: userId,
      });
    });

    it('accepts a type, a city and a date range', () => {
      expect(
        listEventsQuerySchema.parse({
          type: 'concert',
          city: 'Lyon',
          from: '2026-12-05T00:00:00Z',
          to: '2026-12-06T00:00:00Z',
        }),
      ).toEqual({
        page: 1,
        limit: 20,
        type: 'concert',
        city: 'Lyon',
        from: '2026-12-05T00:00:00Z',
        to: '2026-12-06T00:00:00Z',
      });
    });

    it('trims the city and ignores an empty one', () => {
      expect(listEventsQuerySchema.parse({ city: '  Lyon ' }).city).toBe(
        'Lyon',
      );
      expect(listEventsQuerySchema.parse({ city: '   ' })).toEqual({
        page: 1,
        limit: 20,
      });
    });

    it('accepts a from alone and a to alone', () => {
      expect(
        listEventsQuerySchema.parse({ from: '2026-12-05T00:00:00Z' }).from,
      ).toBe('2026-12-05T00:00:00Z');
      expect(
        listEventsQuerySchema.parse({ to: '2026-12-06T00:00:00Z' }).to,
      ).toBe('2026-12-06T00:00:00Z');
    });

    it.each([
      [
        { type: 'opera' },
        'type',
        'Le type doit valoir concert, theatre, sport, conference, festival, other.',
      ],
      [
        { city: 'x'.repeat(101) },
        'city',
        'La ville doit contenir au plus 100 caractères.',
      ],
      [
        { from: '2026-12-05' },
        'from',
        'Le paramètre from doit être au format ISO 8601 en UTC, par exemple 2026-12-05T19:30:00Z.',
      ],
      [
        { to: 'demain' },
        'to',
        'Le paramètre to doit être au format ISO 8601 en UTC, par exemple 2026-12-05T19:30:00Z.',
      ],
      [
        { from: '2026-12-06T00:00:00Z', to: '2026-12-06T00:00:00Z' },
        'to',
        'Le paramètre to doit être postérieur à from.',
      ],
      [
        { user_id: 'abc' },
        'user_id',
        "L'identifiant de l'organisateur doit être un UUID.",
      ],
      [{ page: '0' }, 'page', 'La page doit être supérieure ou égale à 1.'],
      [{ page: '1.5' }, 'page', 'La page doit être un entier.'],
      [{ page: 'abc' }, 'page', 'La page doit être un entier.'],
      [{ limit: '0' }, 'limit', 'La limite doit être comprise entre 1 et 50.'],
      [{ limit: '51' }, 'limit', 'La limite doit être comprise entre 1 et 50.'],
    ])('rejects %j', (query, field, message) => {
      const result = listEventsQuerySchema.safeParse(query);
      expect(result.success).toBe(false);
      expect(result.error?.issues).toContainEqual(
        expect.objectContaining({ path: [field], message }),
      );
    });

    it('rejects an unknown parameter', () => {
      const result = listEventsQuerySchema.safeParse({ sort: 'title' });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].code).toBe('unrecognized_keys');
    });
  });

  describe('eventsListResponseSchema', () => {
    it('accepts a page of summaries with its meta', () => {
      expect(
        eventsListResponseSchema.safeParse({
          data: [summary],
          meta: { page: 1, limit: 20, total: 1 },
        }).success,
      ).toBe(true);
    });

    it('rejects a missing meta', () => {
      expect(eventsListResponseSchema.safeParse({ data: [] }).success).toBe(
        false,
      );
    });
  });
});
