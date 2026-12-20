import { Controller, Get, Param, Query } from '@nestjs/common';
import { AlbumsService } from './albums.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('albums')
export class AlbumsController {
  constructor(private albums: AlbumsService) {}

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.albums.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.albums.findOne(id);
  }
}