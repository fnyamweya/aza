import { BadRequestException, Injectable } from '@nestjs/common';
import { ConvertCurrencyInput, SetExchangeRateInput } from './currency.schemas';

@Injectable()
export class CurrencyService {
  private readonly rates = new Map<string, number>();

  setRate(input: SetExchangeRateInput): void {
    this.rates.set(`${input.baseCurrency}:${input.quoteCurrency}`, input.rate);
  }

  convert(input: ConvertCurrencyInput): { amountMinor: number; currencyCode: string; rate: number } {
    if (input.fromCurrency === input.toCurrency) {
      return { amountMinor: input.amountMinor, currencyCode: input.toCurrency, rate: 1 };
    }

    const rate = this.rates.get(`${input.fromCurrency}:${input.toCurrency}`);
    if (rate === undefined) {
      throw new BadRequestException(`Exchange rate ${input.fromCurrency}:${input.toCurrency} not found`);
    }

    return {
      amountMinor: Math.round(input.amountMinor * rate),
      currencyCode: input.toCurrency,
      rate,
    };
  }
}
