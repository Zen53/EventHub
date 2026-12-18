import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp, resetDatabase } from './app.js';
import { aUser, signUp } from './users.js';

describe('Auth API', () => {
  let app: NestExpressApplication;

  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  it('answers 409 EMAIL_ALREADY_USED to a second registration with the same email', async () => {
    const user = aUser();
    await api().post('/auth/register').send(user).expect(201);

    const { body } = await api()
      .post('/auth/register')
      .send({ ...user, email: user.email.toUpperCase() })
      .expect(409);

    expect(body.error.code).toBe('EMAIL_ALREADY_USED');
  });

  it('answers 401 INVALID_CREDENTIALS to a wrong password', async () => {
    const { user } = await signUp(app);

    const { body } = await api()
      .post('/auth/login')
      .send({ email: user.email, password: 'mauvais123' })
      .expect(401);

    expect(body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('gives access to the profile with the access token of the login', async () => {
    const { accessToken, user } = await signUp(app);

    const { body } = await api()
      .get('/me')
      .auth(accessToken, { type: 'bearer' })
      .expect(200);

    expect(body).toEqual(user);
  });

  it('rotates the refresh token cookie, and refuses the old one', async () => {
    const { refreshCookie } = await signUp(app);

    const refreshed = await api()
      .post('/auth/refresh')
      .set('Cookie', refreshCookie)
      .expect(200);
    expect(refreshed.body.accessToken).toEqual(expect.any(String));

    const { body } = await api()
      .post('/auth/refresh')
      .set('Cookie', refreshCookie)
      .expect(401);
    expect(body.error.code).toBe('INVALID_REFRESH_TOKEN');
  });

  it('refuses the refresh token after logout', async () => {
    const { refreshCookie } = await signUp(app);

    await api().post('/auth/logout').set('Cookie', refreshCookie).expect(204);

    await api().post('/auth/refresh').set('Cookie', refreshCookie).expect(401);
  });
});
