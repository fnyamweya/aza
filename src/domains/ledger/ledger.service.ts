import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateJournalEntryInput } from './ledger.schemas';

interface JournalLine {
  accountCode: string;
  debitMinor: number;
  creditMinor: number;
  currencyCode: string;
}

export interface JournalEntryRecord {
  id: string;
  tenantId: string;
  description: string;
  lines: JournalLine[];
  referenceType?: string;
  referenceId?: string;
  postedAt: string;
}

@Injectable()
export class LedgerService {
  private readonly entries: JournalEntryRecord[] = [];

  constructor(private readonly eventBus: EventBusService) {}

  async postEntry(input: CreateJournalEntryInput): Promise<JournalEntryRecord> {
    const totalDebits = input.lines.reduce((s, l) => s + l.debitMinor, 0);
    const totalCredits = input.lines.reduce((s, l) => s + l.creditMinor, 0);
    if (totalDebits !== totalCredits) {
      throw new BadRequestException('Journal entry debits must equal credits');
    }

    const entry: JournalEntryRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      description: input.description,
      lines: input.lines,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      postedAt: new Date().toISOString(),
    };

    this.entries.push(entry);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: entry.id,
      aggregateType: 'ledger',
      eventType: 'ledger.journal_entry.posted',
      payload: {
        entryId: entry.id,
        tenantId: entry.tenantId,
        totalDebits,
        totalCredits,
        referenceType: entry.referenceType,
        referenceId: entry.referenceId,
      },
      metadata: createEventMetadata('ledger', entry.tenantId, null),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
    return entry;
  }

  async getEntries(tenantId: string): Promise<JournalEntryRecord[]> {
    return this.entries.filter((e) => e.tenantId === tenantId);
  }
}
