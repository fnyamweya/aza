import { Injectable } from '@nestjs/common';
import { SagaState } from './saga.types';

@Injectable()
export class SagaStateRepository {
  private readonly store = new Map<string, SagaState>();

  async save(state: SagaState): Promise<void> {
    this.store.set(state.id, state);
  }

  async getById(id: string): Promise<SagaState | null> {
    return this.store.get(id) ?? null;
  }
}
