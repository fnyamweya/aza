import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

export class DomainException extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = 'DomainException';
  }
}

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    this.logger.warn(`Domain error: ${exception.code} - ${exception.message}`);
    response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
      success: false,
      error: { code: exception.code, message: exception.message },
    });
  }
}
