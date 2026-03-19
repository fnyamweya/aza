import { Body, Controller, Post } from '@nestjs/common';
import { ConvertCurrencySchema, SetExchangeRateSchema } from './currency.schemas';
import { CurrencyService } from './currency.service';

@Controller('currency')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Post('rate')
  setRate(@Body() body: unknown): { success: true } {
    const input = SetExchangeRateSchema.parse(body);
    this.currencyService.setRate(input);
    return { success: true };
  }

  @Post('convert')
  convert(@Body() body: unknown): { success: true; data: unknown } {
    const input = ConvertCurrencySchema.parse(body);
    const data = this.currencyService.convert(input);
    return { success: true, data };
  }
}
