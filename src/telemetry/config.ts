import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const TRUE_VALUES = new Set(['true', '1', 'yes']);

export function isTelemetryDisabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const disabled = env.OTEL_SDK_DISABLED?.trim().toLowerCase();
  if (disabled && TRUE_VALUES.has(disabled)) {
    return true;
  }

  if (env.NODE_ENV === 'test' || env.JEST_WORKER_ID !== undefined) {
    return true;
  }

  return false;
}

export function isHealthCheckUrl(url: string | undefined): boolean {
  if (!url) {
    return false;
  }

  const path = url.split('?')[0] ?? '';
  return path === '/health' || path.startsWith('/health/');
}

export function resolveServiceName(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const otelName = env.OTEL_SERVICE_NAME?.trim();
  if (otelName) {
    return otelName;
  }

  const appName = env.APP_NAME?.trim();
  if (appName) {
    return appName;
  }

  return 'OpenLRC';
}

export function applyDevelopmentExporterDefaults(
  env: NodeJS.ProcessEnv = process.env,
): void {
  if ((env.NODE_ENV ?? 'development') === 'production') {
    return;
  }

  env.OTEL_TRACES_EXPORTER ??= 'console';
  env.OTEL_METRICS_EXPORTER ??= 'none';
  env.OTEL_LOGS_EXPORTER ??= 'none';
}

export function readPackageVersion(
  roots: string[] = [__dirname, join(__dirname, '..')],
): string {
  for (const root of roots) {
    for (const relative of ['package.json', join('..', 'package.json')]) {
      try {
        const parsed = JSON.parse(
          readFileSync(join(root, relative), 'utf8'),
        ) as { version?: unknown };
        if (typeof parsed.version === 'string' && parsed.version.length > 0) {
          return parsed.version;
        }
      } catch {
        // Keep looking; compiled and source layouts differ.
      }
    }
  }

  return '0.0.0';
}
