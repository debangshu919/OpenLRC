import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import { FastifyOtelInstrumentation } from '@fastify/otel';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import {
  defaultResource,
  resourceFromAttributes,
} from '@opentelemetry/resources';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { config as loadDotenv } from 'dotenv';
import {
  applyDevelopmentExporterDefaults,
  isHealthCheckUrl,
  isTelemetryDisabled,
  readPackageVersion,
  resolveServiceName,
} from './telemetry/config';

loadDotenv({ quiet: true });
registerEsmInstrumentationHook();

let sdk: NodeSDK | undefined;
let startAttempted = false;
let shutdownPromise: Promise<void> | undefined;

export function startTelemetry(): void {
  if (startAttempted) {
    return;
  }
  startAttempted = true;

  if (isTelemetryDisabled()) {
    return;
  }

  applyDevelopmentExporterDefaults();

  sdk = new NodeSDK({
    serviceName: resolveServiceName(),
    resource: defaultResource().merge(
      resourceFromAttributes({
        [ATTR_SERVICE_VERSION]: readPackageVersion(),
      }),
    ),
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-dns': { enabled: false },
        '@opentelemetry/instrumentation-net': { enabled: false },
        '@opentelemetry/instrumentation-http': {
          ignoreIncomingRequestHook: (request) => isHealthCheckUrl(request.url),
        },
      }),
      new FastifyOtelInstrumentation({
        registerOnInitialization: true,
        instrumentHooks: false,
        ignorePaths: ({ url }) => isHealthCheckUrl(url),
        requestHook: (span, request) => {
          span.setAttribute('openlrc.request_id', String(request.id));
        },
      }),
    ],
  });

  sdk.start();
}

export async function shutdownTelemetry(): Promise<void> {
  if (!sdk) {
    return;
  }

  shutdownPromise ??= sdk.shutdown().finally(() => {
    sdk = undefined;
  });

  await shutdownPromise;
}

function registerEsmInstrumentationHook(): void {
  try {
    register(
      '@opentelemetry/instrumentation/hook.mjs',
      pathToFileURL(__filename).href,
    );
  } catch {
    // The process may already have been started with --experimental-loader.
  }
}

startTelemetry();

process.once('beforeExit', () => {
  void shutdownTelemetry();
});
