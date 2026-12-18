import type { CreateEventBody, Event } from '@eventhub/schemas';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp, resetDatabase } from './app.js';
import { signUp } from './users.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const inDays = (days: number) =>
  new Date(Date.now() + days * ONE_DAY_MS).toISOString();

const anEvent = (
  overrides: Partial<CreateEventBody> = {},
): CreateEventBody => ({
  title: 'Concert de jazz',
  description: 'Une soirée jazz avec le quartet de Lyon.',
  startsAt: inDays(7),
  endsAt: null,
  location: {
    name: 'Salle Molière',
    address: '18 quai de Bondy',
    city: 'Lyon',
  },
  imageUrl: null,
  type: 'concert',
  ...overrides,
});

describe('Events API', () => {
  let app: NestExpressApplication;

  const api = () => request(app.getHttpServer());

  const createEvent = async (
    accessToken: string,
    overrides: Partial<CreateEventBody> = {},
  ): Promise<Event> => {
    const response = await api()
      .post('/events')
      .auth(accessToken, { type: 'bearer' })
      .send(anEvent(overrides))
      .expect(201);
    return response.body as Event;
  };

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  it('creates an event organized by the signed-in user and stores it', async () => {
    const { accessToken, user } = await signUp(app);

    const created = await createEvent(accessToken);

    expect(created).toMatchObject({
      title: 'Concert de jazz',
      status: 'published',
      organizer: { id: user.id, firstName: 'Camille', lastName: 'Martin' },
    });
    const { body } = await api().get(`/events/${created.id}`).expect(200);
    expect(body).toEqual(created);
  });

  it('answers 401 UNAUTHORIZED to a creation without access token', async () => {
    const { body } = await api().post('/events').send(anEvent()).expect(401);

    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('answers 400 VALIDATION_ERROR with the invalid fields', async () => {
    const { accessToken } = await signUp(app);

    const { body } = await api()
      .post('/events')
      .auth(accessToken, { type: 'bearer' })
      .send(anEvent({ startsAt: inDays(-1) }))
      .expect(400);

    expect(body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [expect.objectContaining({ field: 'startsAt' })],
    });
  });

  it('lists the upcoming events sorted by start date, filtered by city', async () => {
    const { accessToken } = await signUp(app);
    const later = await createEvent(accessToken, { startsAt: inDays(10) });
    const sooner = await createEvent(accessToken, { startsAt: inDays(3) });
    await createEvent(accessToken, {
      location: { name: 'Le Bikini', address: 'Rue Hermès', city: 'Toulouse' },
    });

    const { body } = await api()
      .get('/events')
      .query({ city: 'lyon' })
      .expect(200);

    expect(body.data.map((event: Event) => event.id)).toEqual([
      sooner.id,
      later.id,
    ]);
  });

  it('lets only the organizer modify the event', async () => {
    const organizer = await signUp(app);
    const other = await signUp(app);
    const created = await createEvent(organizer.accessToken);

    const forbidden = await api()
      .patch(`/events/${created.id}`)
      .auth(other.accessToken, { type: 'bearer' })
      .send({ title: 'Titre piraté' })
      .expect(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN');

    const { body } = await api()
      .patch(`/events/${created.id}`)
      .auth(organizer.accessToken, { type: 'bearer' })
      .send({ title: 'Concert de jazz manouche' })
      .expect(200);
    expect(body.title).toBe('Concert de jazz manouche');
  });

  it('deletes the event, then answers 404 EVENT_NOT_FOUND', async () => {
    const { accessToken } = await signUp(app);
    const created = await createEvent(accessToken);

    await api()
      .delete(`/events/${created.id}`)
      .auth(accessToken, { type: 'bearer' })
      .expect(204);

    const { body } = await api().get(`/events/${created.id}`).expect(404);
    expect(body.error.code).toBe('EVENT_NOT_FOUND');
  });
});
