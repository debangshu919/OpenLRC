import { ConsoleLogger, type ConsoleLoggerOptions } from '@nestjs/common';
import { logs, SeverityNumber } from '@opentelemetry/api';

const SEVERITY_TEXT: Record<
  'fatal' | 'error' | 'warn' | 'log' | 'debug' | 'verbose',
  { text: string; number: SeverityNumber }
> = {
  fatal: { text: 'FATAL', number: SeverityNumber.FATAL },
  error: { text: 'ERROR', number: SeverityNumber.ERROR },
  warn: { text: 'WARN', number: SeverityNumber.WARN },
  log: { text: 'INFO', number: SeverityNumber.INFO },
  debug: { text: 'DEBUG', number: SeverityNumber.DEBUG },
  verbose: { text: 'TRACE', number: SeverityNumber.TRACE },
};

export class OpenTelemetryLogger extends ConsoleLogger {
  constructor(context: string, options: ConsoleLoggerOptions = {}) {
    super(context, options);
  }

  override log(message: unknown, context?: string): void;
  override log(message: unknown, ...optionalParams: unknown[]): void;
  override log(message: unknown, ...optionalParams: unknown[]): void {
    super.log(message, ...optionalParams);
    this.emit('log', message, optionalParams);
  }

  override error(message: unknown, stackOrContext?: string): void;
  override error(message: unknown, stack?: string, context?: string): void;
  override error(message: unknown, ...optionalParams: unknown[]): void;
  override error(message: unknown, ...optionalParams: unknown[]): void {
    super.error(message, ...optionalParams);
    this.emit('error', message, optionalParams);
  }

  override warn(message: unknown, context?: string): void;
  override warn(message: unknown, ...optionalParams: unknown[]): void;
  override warn(message: unknown, ...optionalParams: unknown[]): void {
    super.warn(message, ...optionalParams);
    this.emit('warn', message, optionalParams);
  }

  override debug(message: unknown, context?: string): void;
  override debug(message: unknown, ...optionalParams: unknown[]): void;
  override debug(message: unknown, ...optionalParams: unknown[]): void {
    super.debug(message, ...optionalParams);
    this.emit('debug', message, optionalParams);
  }

  override verbose(message: unknown, context?: string): void;
  override verbose(message: unknown, ...optionalParams: unknown[]): void;
  override verbose(message: unknown, ...optionalParams: unknown[]): void {
    super.verbose(message, ...optionalParams);
    this.emit('verbose', message, optionalParams);
  }

  override fatal(message: unknown, stackOrContext?: string): void;
  override fatal(message: unknown, stack?: string, context?: string): void;
  override fatal(message: unknown, ...optionalParams: unknown[]): void;
  override fatal(message: unknown, ...optionalParams: unknown[]): void {
    super.fatal(message, ...optionalParams);
    this.emit('fatal', message, optionalParams);
  }

  private emit(
    level: keyof typeof SEVERITY_TEXT,
    message: unknown,
    optionalParams: unknown[],
  ): void {
    if (!this.isLevelEnabled(level)) {
      return;
    }

    const severity = SEVERITY_TEXT[level];
    const context = [...optionalParams]
      .reverse()
      .find((param) => typeof param === 'string');

    try {
      logs.getLogger('OpenLRC').emit({
        severityNumber: severity.number,
        severityText: severity.text,
        body: formatLogBody(message),
        attributes: {
          ...(typeof context === 'string' ? { 'nestjs.context': context } : {}),
        },
      });
    } catch {
      // Logging must never take down a request because export failed.
    }
  }
}

function formatLogBody(message: unknown): string {
  if (typeof message === 'string') {
    return message;
  }

  if (message instanceof Error) {
    return message.stack ?? message.message;
  }

  try {
    return JSON.stringify(message);
  } catch {
    return String(message);
  }
}
