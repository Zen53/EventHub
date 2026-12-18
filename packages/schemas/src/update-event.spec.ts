import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  eventSchema,
  updateEventBodySchema,
  updateEventResponseSchema,
} from './event.js';

const location = {
  name: 'Salle Molière',
  address: '18 quai de Bondy',
  city: 'Lyon',
};

function issuesOf(value: unknown) {
  const result = updateEventBodySchema.safeParse(value);
  expect(result.success).toBe(false);
  return (result.error?.issues ?? []).map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

describe('updateEventBodySchema', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-24T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { title: 'Concert de blues' },
    { description: 'Une soirée blues avec le trio de Lyon.' },
    { startsAt: '2026-12-06T19:30:00Z' },
    { endsAt: '2026-12-05T23:00:00Z' },
    { endsAt: null },
    { location },
    { imageUrl: 'https://exemple.fr/blues.jpg' },
    { imageUrl: null },
    { type: 'festival' },
    {
      startsAt: '2026-12-06T19:30:00Z',
      endsAt: '2026-12-06T22:00:00Z',
      type: 'concert',
    },
  ])('accepts the subset %j', (body) => {
    expect(updateEventBodySchema.parse(body)).toEqual(body);
  });

  it('trims the text fields', () => {
    expect(
      updateEventBodySchema.parse({
        title: '  Concert de blues  ',
        location: { ...location, city: ' Lyon ' },
      }),
    ).toEqual({ title: 'Concert de blues', location });
  });

  it.each([
    [{ title: 'ab' }, 'title', 'Le titre doit contenir au moins 3 caractères.'],
    [{ title: null }, 'title', 'Le titre est obligatoire.'],
    [
      { startsAt: '2026-11-24T09:59:59Z' },
      'startsAt',
      'La date doit être dans le futur.',
    ],
    [
      { startsAt: '05/12/2026' },
      'startsAt',
      'La date de début doit être au format ISO 8601 en UTC, par exemple 2026-12-05T19:30:00Z.',
    ],
    [
      { startsAt: '2026-12-05T19:30:00Z', endsAt: '2026-12-05T19:30:00Z' },
      'endsAt',
      'La date de fin doit être postérieure à la date de début.',
    ],
    [{ location: null }, 'location', 'Le lieu est obligatoire.'],
    [
      { location: { name: 'Zénith' } },
      'location.address',
      "L'adresse est obligatoire.",
    ],
    [
      { imageUrl: 'javascript:alert(1)' },
      'imageUrl',
      "L'image doit être une URL http(s) valide.",
    ],
    [
      { type: 'opera' },
      'type',
      'Le type doit valoir concert, theatre, sport, conference, festival, other.',
    ],
  ])('rejects %j on %s', (body, path, message) => {
    expect(issuesOf(body)).toContainEqual({ path, message });
  });

  it.each([[{}], [{ ticketCategories: [] }]])(
    'rejects %j, which changes no event field',
    (body) => {
      expect(issuesOf(body)).toEqual([
        { path: '', message: 'Au moins un champ doit être modifié.' },
      ]);
    },
  );

  it('ignores the ticketing fields sent with an event field', () => {
    expect(
      updateEventBodySchema.parse({
        title: 'Concert de blues',
        ticketCategories: [{ name: 'Fosse', priceCents: 2500, capacity: 300 }],
        maxTicketsPerReservation: 4,
      }),
    ).toEqual({ title: 'Concert de blues' });
  });

  it.each([
    ['status', { status: 'cancelled' }],
    ['organizer', { organizer: { id: 'x' } }],
  ])('rejects the field %s that the client does not send', (key, body) => {
    const result = updateEventBodySchema.safeParse({
      title: 'Concert de blues',
      ...body,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([
      expect.objectContaining({ code: 'unrecognized_keys', keys: [key] }),
    ]);
  });

  it.each([null, [], 'texte'])('rejects the non object body %j', (body) => {
    expect(issuesOf(body)).toEqual([
      { path: '', message: 'Le corps de la requête doit être un objet JSON.' },
    ]);
  });

  it('answers with the full Event', () => {
    expect(updateEventResponseSchema).toBe(eventSchema);
  });
});
