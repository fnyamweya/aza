import { Body, Controller, Post } from '@nestjs/common';
import { CalculateChargesSchema } from './charges.schemas';
import { ChargesService } from './charges.service';

@Controller('charges')
export class ChargesController {
  constructor(private readonly chargesService: ChargesService) {}

  @Post('calculate')
  calculate(@Body() body: unknown): { success: true; data: unknown } {
    const input = CalculateChargesSchema.parse(body);
    const data = this.chargesService.calculate(input);
    return { success: true, data };
  }
}
