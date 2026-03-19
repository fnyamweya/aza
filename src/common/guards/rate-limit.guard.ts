import { CanActivate, ExecutionContext, Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly requestCounts = new Map<string, { count: number; resetAt: number }>();
  private readonly windowMs = 60_000;
  private readonly maxRequests = 120;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const key = (request.ip as string) ?? 'unknown';
    const now = Date.now();
    const record = this.requestCounts.get(key);

    if (!record || now > record.resetAt) {
      this.requestCounts.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    record.count += 1;
    if (record.count > this.maxRequests) {
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }
}
