import { Controller, Get } from '@nestjs/common';
import { ReportingService } from './reporting.service';

@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('summary')
  getSummary(): { success: true; data: unknown } {
    const data = this.reportingService.getSummary();
    return { success: true, data };
  }
}
