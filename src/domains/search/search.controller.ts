import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';
import { DomainSearchService } from './search.service';

const SearchProductsQuerySchema = z.object({
  tenantId: z.string().uuid(),
  query: z.string().optional(),
});

@Controller('search')
export class DomainSearchController {
  constructor(private readonly searchService: DomainSearchService) {}

  @Get('products')
  async searchProducts(@Query() query: unknown): Promise<{ success: true; data: unknown }> {
    const input = SearchProductsQuerySchema.parse(query);
    const data = await this.searchService.searchProducts(input);
    return { success: true, data };
  }
}
