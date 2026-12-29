import { logs } from '@opentelemetry/api';
import { OpenTelemetryLogger } from './logger';

describe('OpenTelemetryLogger', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('writes Nest logs to the OpenTelemetry logs API', () => {
    const emit = jest.fn();
    jest.spyOn(logs, 'getLogger').mockReturnValue({
      emit,
      enabled: () => true,
    });

    const logger = new OpenTelemetryLogger('OpenLRC', {
      logLevels: ['log', 'error'],
      forceConsole: true,
    });
    jest.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.log('listening', 'Bootstrap');

    expect(emit).toHaveBeenCalledWith(
      expect.objectContaining({
        body: 'listening',
        severityText: 'INFO',
        attributes: { 'nestjs.context': 'Bootstrap' },
      }),
    );
  });
});
