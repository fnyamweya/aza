import { Injectable } from '@nestjs/common';

@Injectable()
export class RedisCacheService {
  private readonly cache = new Map<string, { value: unknown; expiresAt: number }>();

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    this.cache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) {
      return null;
    }

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.value as T;
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }
}
