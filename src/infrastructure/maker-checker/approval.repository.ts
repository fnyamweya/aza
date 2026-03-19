import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { MakerCheckerRequest } from './maker-checker.types';

@Injectable()
export class ApprovalRepository {
  private readonly store = new Map<string, MakerCheckerRequest>();

  async save(request: MakerCheckerRequest): Promise<void> {
    this.store.set(request.id, request);
  }

  async getById(id: string): Promise<MakerCheckerRequest | null> {
    return this.store.get(id) ?? null;
  }

  async getByType(type: string, tenantId: string): Promise<MakerCheckerRequest[]> {
    return Array.from(this.store.values()).filter(
      (r) => r.type === type && r.tenantId === tenantId,
    );
  }
}
