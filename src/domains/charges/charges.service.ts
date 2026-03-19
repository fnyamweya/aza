import { Injectable } from '@nestjs/common';
import { CalculateChargesInput } from './charges.schemas';

export interface ChargesBreakdown {
  subtotalMinor: number;
  taxMinor: number;
  commissionMinor: number;
  totalMinor: number;
  currencyCode: string;
}

@Injectable()
export class ChargesService {
  calculate(input: CalculateChargesInput): ChargesBreakdown {
    const taxMinor = Math.round((input.subtotalMinor * input.taxRatePercent) / 100);
    const commissionMinor = Math.round((input.subtotalMinor * input.commissionRatePercent) / 100);
    return {
      subtotalMinor: input.subtotalMinor,
      taxMinor,
      commissionMinor,
      totalMinor: input.subtotalMinor + taxMinor,
      currencyCode: input.currencyCode,
    };
  }
}
