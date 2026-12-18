import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { configureApp } from './app.setup.js';

describe('configureApp', () => {
  it('trusts the configured proxy hops and parses the cookies', () => {
    const config = { get: vi.fn().mockReturnValue(2) };
    const app = {
      get: vi.fn((token: unknown) =>
        token === ConfigService ? config : undefined,
      ),
      set: vi.fn(),
      use: vi.fn(),
    };

    configureApp(app as unknown as NestExpressApplication);

    expect(config.get).toHaveBeenCalledWith('TRUSTED_PROXY_HOPS', {
      infer: true,
    });
    expect(app.set).toHaveBeenCalledWith('trust proxy', 2);
    expect(app.use).toHaveBeenCalledWith(expect.any(Function));
  });
});
