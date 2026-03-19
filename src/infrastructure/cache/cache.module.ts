import { Module } from '@nestjs/common';
import { CacheInvalidationService } from './cache-invalidation.service';
import { RedisCacheService } from './redis-cache.service';

@Module({
  providers: [RedisCacheService, CacheInvalidationService],
  exports: [RedisCacheService, CacheInvalidationService],
})
export class CacheModule {}
