import { Controller, Get, Param, Query } from '@nestjs/common';
import { ArtistsService } from './artists.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('artists')
export class ArtistsController {
  constructor(private artists: ArtistsService) {}

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.artists.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.artists.findOne(id);
  }
}