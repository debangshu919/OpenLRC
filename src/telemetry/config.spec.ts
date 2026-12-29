import {
  applyDevelopmentExporterDefaults,
  isHealthCheckUrl,
  isTelemetryDisabled,
  resolveServiceName,
} from './config';

describe('isTelemetryDisabled', () => {
  it('honors OTEL_SDK_DISABLED', () => {
    expect(isTelemetryDisabled({ OTEL_SDK_DISABLED: 'true' })).toBe(true);
    expect(isTelemetryDisabled({ OTEL_SDK_DISABLED: '1' })).toBe(true);
  });

  it('disables the SDK in tests', () => {
    expect(isTelemetryDisabled({ NODE_ENV: 'test' })).toBe(true);
    expect(isTelemetryDisabled({ JEST_WORKER_ID: '1' })).toBe(true);
  });

  it('leaves the SDK enabled for a normal process', () => {
    expect(
      isTelemetryDisabled({
        NODE_ENV: 'production',
        OTEL_SDK_DISABLED: 'false',
      }),
    ).toBe(false);
  });
});

describe('isHealthCheckUrl', () => {
  it.each(['/health', '/health/live', '/health/ready', '/health?ready=1'])(
    'matches %s',
    (url) => {
      expect(isHealthCheckUrl(url)).toBe(true);
    },
  );

  it.each([undefined, '/', '/lyrics', '/healthz', '/api/health'])(
    'does not match %s',
    (url) => {
      expect(isHealthCheckUrl(url)).toBe(false);
    },
  );
});

describe('resolveServiceName', () => {
  it('prefers OTEL_SERVICE_NAME, then APP_NAME', () => {
    expect(
      resolveServiceName({
        OTEL_SERVICE_NAME: 'lyrics-api',
        APP_NAME: 'OpenLRC',
      }),
    ).toBe('lyrics-api');
    expect(resolveServiceName({ APP_NAME: 'OpenLRC API' })).toBe('OpenLRC API');
    expect(resolveServiceName({})).toBe('OpenLRC');
  });
});

describe('applyDevelopmentExporterDefaults', () => {
  it('prints traces locally and leaves production exporters alone', () => {
    const development: NodeJS.ProcessEnv = { NODE_ENV: 'development' };
    applyDevelopmentExporterDefaults(development);
    expect(development).toMatchObject({
      OTEL_TRACES_EXPORTER: 'console',
      OTEL_METRICS_EXPORTER: 'none',
      OTEL_LOGS_EXPORTER: 'none',
    });

    const production: NodeJS.ProcessEnv = { NODE_ENV: 'production' };
    applyDevelopmentExporterDefaults(production);
    expect(production.OTEL_TRACES_EXPORTER).toBeUndefined();
    expect(production.OTEL_METRICS_EXPORTER).toBeUndefined();
    expect(production.OTEL_LOGS_EXPORTER).toBeUndefined();
  });

  it('does not override explicit exporter settings', () => {
    const env: NodeJS.ProcessEnv = {
      NODE_ENV: 'development',
      OTEL_TRACES_EXPORTER: 'otlp',
    };
    applyDevelopmentExporterDefaults(env);
    expect(env.OTEL_TRACES_EXPORTER).toBe('otlp');
  });
});
