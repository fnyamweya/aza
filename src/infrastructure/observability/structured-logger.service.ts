import { Injectable, LoggerService } from '@nestjs/common';

@Injectable()
export class StructuredLoggerService implements LoggerService {
  log(message: string): void {
    console.log(JSON.stringify({ level: 'info', message, timestamp: new Date().toISOString() }));
  }

  error(message: string, trace?: string): void {
    console.error(JSON.stringify({ level: 'error', message, trace, timestamp: new Date().toISOString() }));
  }

  warn(message: string): void {
    console.warn(JSON.stringify({ level: 'warn', message, timestamp: new Date().toISOString() }));
  }

  debug(message: string): void {
    console.debug(JSON.stringify({ level: 'debug', message, timestamp: new Date().toISOString() }));
  }

  verbose(message: string): void {
    console.info(JSON.stringify({ level: 'verbose', message, timestamp: new Date().toISOString() }));
  }
}
