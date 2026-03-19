import { Injectable } from '@nestjs/common';

@Injectable()
export class ReadModelRepository {
  private readonly store = new Map<string, Map<string, Record<string, unknown>>>();

  async upsert(namespace: string, key: string, value: Record<string, unknown>): Promise<void> {
    const ns = this.store.get(namespace) ?? new Map<string, Record<string, unknown>>();
    ns.set(key, value);
    this.store.set(namespace, ns);
  }

  async patch(namespace: string, key: string, patch: Record<string, unknown>): Promise<void> {
    const current = await this.get(namespace, key);
    if (!current) {
      return;
    }

    await this.upsert(namespace, key, { ...current, ...patch });
  }

  async get(namespace: string, key: string): Promise<Record<string, unknown> | null> {
    return this.store.get(namespace)?.get(key) ?? null;
  }

  async list(namespace: string): Promise<Record<string, unknown>[]> {
    return Array.from(this.store.get(namespace)?.values() ?? []);
  }
}
