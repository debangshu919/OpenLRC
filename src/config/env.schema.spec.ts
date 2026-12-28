import { parseEnv } from './env.schema';

describe('parseEnv', () => {
  it('applies production-safe defaults', () => {
    expect(parseEnv({})).toEqual({
      NODE_ENV: 'development',
      APP_NAME: 'OpenLRC',
      HOST: '0.0.0.0',
      PORT: 3000,
      TRUST_PROXY: false,
      CORS_ORIGINS: [],
      GLOBAL_PREFIX: '',
      BODY_LIMIT_BYTES: 1_048_576,
      GRACEFUL_SHUTDOWN_TIMEOUT_MS: 5000,
      HEALTH_HEAP_LIMIT: '512mb',
      LOG_LEVEL: 'log',
    });
  });

  it('coerces and normalizes provided values', () => {
    expect(
      parseEnv({
        NODE_ENV: 'production',
        APP_NAME: 'OpenLRC API',
        HOST: '127.0.0.1',
        PORT: '8080',
        TRUST_PROXY: '10.0.0.0/8',
        CORS_ORIGINS: 'https://app.example.com, https://admin.example.com',
        GLOBAL_PREFIX: '/api/v1/',
        BODY_LIMIT_BYTES: '2048',
        GRACEFUL_SHUTDOWN_TIMEOUT_MS: '1500',
        HEALTH_HEAP_LIMIT: '256mb',
        LOG_LEVEL: 'warn',
      }),
    ).toEqual({
      NODE_ENV: 'production',
      APP_NAME: 'OpenLRC API',
      HOST: '127.0.0.1',
      PORT: 8080,
      TRUST_PROXY: '10.0.0.0/8',
      CORS_ORIGINS: ['https://app.example.com', 'https://admin.example.com'],
      GLOBAL_PREFIX: 'api/v1',
      BODY_LIMIT_BYTES: 2048,
      GRACEFUL_SHUTDOWN_TIMEOUT_MS: 1500,
      HEALTH_HEAP_LIMIT: '256mb',
      LOG_LEVEL: 'warn',
    });
  });

  it('rejects invalid ports', () => {
    expect(() => parseEnv({ PORT: '70000' })).toThrow(
      /Invalid environment configuration/,
    );
  });

  it('rejects invalid heap limits', () => {
    expect(() => parseEnv({ HEALTH_HEAP_LIMIT: 'lots' })).toThrow(
      /Invalid environment configuration/,
    );
  });
});
