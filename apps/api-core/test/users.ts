import type { LoginResponse, RegisterBody } from '@eventhub/schemas';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';

export const TEST_PASSWORD = 'motdepasse123';

let sequence = 0;

export function aUser(overrides: Partial<RegisterBody> = {}): RegisterBody {
  sequence += 1;
  return {
    email: `user${sequence}@eventhub.test`,
    password: TEST_PASSWORD,
    firstName: 'Camille',
    lastName: 'Martin',
    ...overrides,
  };
}

export interface SignedInUser extends LoginResponse {
  refreshCookie: string;
}

export async function signUp(
  app: NestExpressApplication,
  overrides: Partial<RegisterBody> = {},
): Promise<SignedInUser> {
  const body = aUser(overrides);
  await request(app.getHttpServer())
    .post('/auth/register')
    .send(body)
    .expect(201);
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: body.email, password: body.password })
    .expect(200);
  const refreshCookie = response
    .get('Set-Cookie')
    ?.find((cookie) => cookie.startsWith('refreshToken='))
    ?.split(';')[0];
  if (refreshCookie === undefined) {
    throw new Error('POST /auth/login did not set the refreshToken cookie');
  }
  return { ...(response.body as LoginResponse), refreshCookie };
}
