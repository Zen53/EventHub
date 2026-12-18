import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './core/config/env.schema.js';
import { setupOpenApi } from './core/openapi/openapi.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  configureApp(app);
  // Closes the database connection on SIGTERM/SIGINT.
  app.enableShutdownHooks();
  setupOpenApi(app);
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
