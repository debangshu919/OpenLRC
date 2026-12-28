import { registerAs } from '@nestjs/config';
import { loadEnv } from './load-env';

export const appConfig = registerAs('app', () => {
  const env = loadEnv();

  return {
    name: env.APP_NAME,
    nodeEnv: env.NODE_ENV,
    isProduction: env.NODE_ENV === 'production',
    isTest: env.NODE_ENV === 'test',
    host: env.HOST,
    port: env.PORT,
    trustProxy: env.TRUST_PROXY,
    corsOrigins: env.CORS_ORIGINS,
    globalPrefix: env.GLOBAL_PREFIX,
    bodyLimitBytes: env.BODY_LIMIT_BYTES,
    gracefulShutdownTimeoutMs: env.GRACEFUL_SHUTDOWN_TIMEOUT_MS,
    healthHeapLimit: env.HEALTH_HEAP_LIMIT,
    logLevel: env.LOG_LEVEL,
  };
});

export type AppConfig = ReturnType<typeof appConfig>;
