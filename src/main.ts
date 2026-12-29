import './instrumentation';
import { Logger, LogLevel, RequestMethod } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module';
import { appConfig } from './config/configuration';
import { loadEnv } from './config/load-env';
import { shutdownTelemetry } from './instrumentation';
import { OpenTelemetryLogger } from './telemetry/logger';

const LOG_LEVELS: LogLevel[] = [
  'fatal',
  'error',
  'warn',
  'log',
  'debug',
  'verbose',
];

function resolveLoggerLevels(level: LogLevel): LogLevel[] {
  const index = LOG_LEVELS.indexOf(level);
  return LOG_LEVELS.slice(0, index + 1);
}

export async function createApp(): Promise<NestFastifyApplication> {
  const env = loadEnv();

  const logger = new OpenTelemetryLogger(env.APP_NAME, {
    logLevels: resolveLoggerLevels(env.LOG_LEVEL),
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      trustProxy: env.TRUST_PROXY,
      bodyLimit: env.BODY_LIMIT_BYTES,
      requestIdHeader: 'x-request-id',
      genReqId: (request: {
        headers: Record<string, string | string[] | undefined>;
      }) => {
        const header = request.headers['x-request-id'];
        return typeof header === 'string' && header.length > 0
          ? header
          : randomUUID();
      },
    }),
    {
      bufferLogs: true,
      logger,
    },
  );

  const config = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

  app.useSecurityHeaders();
  app.enableShutdownHooks();

  if (config.corsOrigins.length > 0) {
    const allowAnyOrigin = config.corsOrigins.includes('*');
    app.enableCors({
      origin: allowAnyOrigin ? true : config.corsOrigins,
      credentials: !allowAnyOrigin,
    });
  }

  if (config.globalPrefix.length > 0) {
    app.setGlobalPrefix(config.globalPrefix, {
      exclude: [
        { path: 'health', method: RequestMethod.GET },
        { path: 'health/live', method: RequestMethod.GET },
        { path: 'health/ready', method: RequestMethod.GET },
      ],
    });
  }

  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook('onSend', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });
  fastify.addHook('onClose', async () => {
    await shutdownTelemetry();
  });

  return app;
}

async function bootstrap() {
  const app = await createApp();
  const config = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

  await app.listen(config.port, config.host);
  Logger.log(
    `${config.name} listening on http://${config.host}:${config.port}`,
    'Bootstrap',
  );
}

if (require.main === module) {
  void bootstrap();
}
