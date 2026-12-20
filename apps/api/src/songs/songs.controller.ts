import { Controller, Get, Param, Query } from '@nestjs/common';
import { SongsService } from './songs.service';
import { SongQueryDto } from './dto/song-query.dto';

@Controller('songs')
export class SongsController {
  constructor(private songs: SongsService) {}

  @Get() // GET /api/v1/songs
  findAll(@Query() query: SongQueryDto) {
        console.log('DTO?', query instanceof SongQueryDto, query); // debug tạm

    return this.songs.findAll(query);
  }

  @Get(':id') // GET /api/v1/songs/abc123
  findOne(@Param('id') id: string) {
    return this.songs.findOne(id);
  }
}