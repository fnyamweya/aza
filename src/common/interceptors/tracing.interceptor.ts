import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TracingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const traceId = request.headers['x-trace-id'] ?? request.headers['x-correlation-id'] ?? '';
    (request as Record<string, unknown>).traceId = traceId;
    return next.handle();
  }
}
