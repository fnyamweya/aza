import { Injectable } from '@nestjs/common';
import { ReadModelRepository } from '../../infrastructure/cqrs/read-model.repository';

interface SearchProductsParams {
  tenantId: string;
  query?: string;
}

@Injectable()
export class DomainSearchService {
  constructor(private readonly readModelRepository: ReadModelRepository) {}

  async searchProducts(params: SearchProductsParams): Promise<Record<string, unknown>[]> {
    const rows = await this.readModelRepository.list('products_index');
    const normalizedQuery = params.query?.trim().toLowerCase();

    return rows.filter((row) => {
      const rowTenantId = String(row.tenantId ?? '');
      if (rowTenantId !== params.tenantId) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = `${String(row.name ?? '')} ${String(row.slug ?? '')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }
}
