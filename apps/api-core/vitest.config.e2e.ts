import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    setupFiles: ['./test/setup.ts'],
    fileParallelism: false,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: 'test',
      JWT_ACCESS_SECRET: 'e2e-only-access-secret-of-32-chars!!',
      SMTP_URL: 'smtp://localhost:1025',
      MAIL_FROM: 'EventHub <no-reply@eventhub.test>',
      WEB_URL: 'http://localhost:3000',
      TRUSTED_PROXY_HOPS: '0',
    },
  },
});
