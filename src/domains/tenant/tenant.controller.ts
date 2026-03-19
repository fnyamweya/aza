import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { CreateTenantSchema } from './tenant.schemas';
import { TenantService } from './tenant.service';

@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateTenantSchema.parse(body);
    const tenant = await this.tenantService.create(input);
    return { success: true, data: tenant };
  }

  @Get(':id')
  async get(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const tenant = await this.tenantService.getById(id);
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return { success: true, data: tenant };
  }
}
