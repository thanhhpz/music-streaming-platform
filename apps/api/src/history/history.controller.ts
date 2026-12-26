import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { RecordPlayDto } from './dto/record-play.dto';
import { HistoryService } from './history.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class HistoryController {
  constructor(private history: HistoryService) {}

  @Post('history')
  @HttpCode(200)
  record(@CurrentUser('id') userId: string, @Body() dto: RecordPlayDto) {
    return this.history.record(userId, dto.songId);
  }

  @Get('me/history')
  list(@CurrentUser('id') userId: string, @Query() q: PaginationDto) {
    return this.history.list(userId, q);
  }
}