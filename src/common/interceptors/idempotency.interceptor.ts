import {
  BadRequestException,
  CallHandler,
  ConflictException,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, of, tap, catchError, throwError } from 'rxjs';
import { createHash } from 'crypto';
import { IdempotencyService } from '../../infrastructure/idempotency/idempotency.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly idempotencyService: IdempotencyService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['idempotency-key'] as string | undefined;

    if (!idempotencyKey) {
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
        throw new BadRequestException('Idempotency-Key header is required for mutating operations');
      }

      return next.handle();
    }

    const existing = await this.idempotencyService.get(idempotencyKey);

    if (existing?.status === 'COMPLETED') {
      const currentHash = this.hashRequest(request.body);
      if (currentHash !== existing.requestHash) {
        throw new ConflictException('Idempotency key reused with different request body');
      }

      return of(existing.responseBody);
    }

    if (existing?.status === 'PROCESSING' && existing.lockedUntil && existing.lockedUntil > new Date()) {
      throw new ConflictException('Request is currently being processed');
    }

    await this.idempotencyService.lock({
      key: idempotencyKey,
      method: request.method,
      path: request.path,
      requestHash: this.hashRequest(request.body),
      tenantId: request.tenantId ?? null,
      lockedUntil: new Date(Date.now() + 30_000),
    });

    return next.handle().pipe(
      tap(async (response) => {
        await this.idempotencyService.complete(idempotencyKey, 200, response);
      }),
      catchError((error) => {
        return throwError(() => error);
      }),
    );
  }

  private hashRequest(body: unknown): string {
    return createHash('sha256').update(JSON.stringify(body ?? '')).digest('hex');
  }
}
