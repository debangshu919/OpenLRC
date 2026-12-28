import { Test, TestingModule } from '@nestjs/testing';
import { HealthCheckService, MemoryHealthIndicator } from '@nestjs/terminus';
import { appConfig } from '../config/configuration';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let healthCheck: jest.Mocked<Pick<HealthCheckService, 'check'>>;
  let memory: { checkHeap: jest.Mock };

  beforeEach(async () => {
    healthCheck = {
      check: jest
        .fn()
        .mockResolvedValue({ status: 'ok', info: {}, details: {} }),
    };
    memory = { checkHeap: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: healthCheck },
        { provide: MemoryHealthIndicator, useValue: memory },
        {
          provide: appConfig.KEY,
          useValue: { healthHeapLimit: '512mb' },
        },
      ],
    }).compile();

    controller = module.get(HealthController);
  });

  it('runs liveness with no indicators', async () => {
    await controller.liveness();
    expect(healthCheck.check).toHaveBeenCalledWith([]);
  });

  it('runs readiness with the configured heap check', async () => {
    await controller.readiness();

    expect(healthCheck.check).toHaveBeenCalledWith(expect.any(Array));
    const indicators = healthCheck.check.mock.calls[0][0] as Array<
      () => unknown
    >;
    expect(indicators).toHaveLength(1);

    indicators[0]();
    expect(memory.checkHeap).toHaveBeenCalledWith('memory_heap', '512mb');
  });
});
