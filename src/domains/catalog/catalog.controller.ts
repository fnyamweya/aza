import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { CatalogService } from './catalog.service';
import { CreateProductSchema } from './catalog.schemas';

const TenantQuerySchema = z.object({ tenantId: z.string().uuid() });

@Controller('catalog/products')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  async createProduct(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateProductSchema.parse(body);
    const data = await this.catalogService.createProduct(input);
    return { success: true, data };
  }

  @Get(':id')
  async getProduct(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.catalogService.getProduct(id);
    return { success: true, data };
  }

  @Get()
  async listProducts(@Query() query: unknown): Promise<{ success: true; data: unknown }> {
    const parsed = TenantQuerySchema.parse(query);
    const data = await this.catalogService.listProducts(parsed.tenantId);
    return { success: true, data };
  }
}
