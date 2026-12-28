import { Controller, Get, Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  HealthCheck,
  HealthCheckService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { appConfig } from '../config/configuration';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly memory: MemoryHealthIndicator,
    @Inject(appConfig.KEY)
    private readonly config: ConfigType<typeof appConfig>,
  ) {}

  @Get('live')
  @HealthCheck()
  liveness() {
    return this.health.check([]);
  }

  @Get()
  @HealthCheck()
  readiness() {
    return this.checkReadiness();
  }

  @Get('ready')
  @HealthCheck()
  readinessAlias() {
    return this.checkReadiness();
  }

  private checkReadiness() {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', this.config.healthHeapLimit),
    ]);
  }
}
