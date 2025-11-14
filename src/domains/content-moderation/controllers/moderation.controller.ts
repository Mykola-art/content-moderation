import { Controller, Get, Param, Post, Query, Body, ParseIntPipe } from '@nestjs/common';
import { ModerationService } from '../services/moderation.service';
import { AnalyzeContentDto } from '../dto/analyze-content.dto';

@Controller('moderation')
export class ModerationController {
  constructor(private readonly service: ModerationService) {}

    @Post('analyze')
    analyze(@Body() dto: AnalyzeContentDto) {
      return this.service.analyze(dto);
    }

    @Get('results/:id')
    async getById(@Param('id') id: string) {
      const res = await this.service.getResultById(id);
      return res;
    }

    @Get('stats')
    stats(@Query('days', new ParseIntPipe({ optional: false })) days: number) {
      return this.service.getStats(days);
    }
}