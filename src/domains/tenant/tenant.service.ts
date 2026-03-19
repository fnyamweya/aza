import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTenantInput } from './tenant.schemas';

export interface TenantRecord {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

@Injectable()
export class TenantService {
  private readonly tenants = new Map<string, TenantRecord>();

  async create(input: CreateTenantInput): Promise<TenantRecord> {
    const tenant: TenantRecord = {
      id: randomUUID(),
      name: input.name,
      slug: input.slug,
      createdAt: new Date().toISOString(),
    };
    this.tenants.set(tenant.id, tenant);
    return tenant;
  }

  async getById(id: string): Promise<TenantRecord | null> {
    return this.tenants.get(id) ?? null;
  }
}
