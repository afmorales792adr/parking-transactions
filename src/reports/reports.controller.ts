import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('daily-summary')
  @ApiOperation({ summary: 'Generate daily transaction summary' })
  @ApiResponse({ status: 200, description: 'Daily summary generated.' })
  @ApiQuery({ name: 'date', required: false, description: 'Optional date in YYYY-MM-DD format', type: String })
  getDailySummary(@Query('date') date?: string) {
    return this.reportsService.getDailySummary(date);
  }
}
