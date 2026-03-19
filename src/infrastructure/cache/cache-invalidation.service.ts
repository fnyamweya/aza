import { Injectable } from '@nestjs/common';
import { RedisCacheService } from './redis-cache.service';

@Injectable()
export class CacheInvalidationService {
  constructor(private readonly cache: RedisCacheService) {}

  async invalidateKeys(keys: string[]): Promise<void> {
    for (const key of keys) {
      await this.cache.del(key);
    }
  }
}
