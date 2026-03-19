import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { ZodError } from 'zod';
import { Response } from 'express';

@Catch(ZodError)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: ZodError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const errors = exception.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));

    response.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Validation failed', errors },
    });
  }
}
