import { Module } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { appConfig } from '../config/configuration';
import { HealthController } from './health.controller';

@Module({
  imports: [
    TerminusModule.forRootAsync({
      inject: [appConfig.KEY],
      useFactory: (config: ConfigType<typeof appConfig>) => ({
        gracefulShutdownTimeoutMs: config.gracefulShutdownTimeoutMs,
        errorLogStyle: 'json' as const,
      }),
    }),
  ],
  controllers: [HealthController],
})
export class HealthModule {}
