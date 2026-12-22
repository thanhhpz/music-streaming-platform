import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { AdminOnly } from '../common/decorators/admin-only.decorator';
import { MAX_AUDIO_BYTES } from '../upload/upload.constants';
import { SongsService } from './songs.service';
import { SongQueryDto } from './dto/song-query.dto';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';

const songFiles = FileFieldsInterceptor(
  [
    { name: 'audio', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ],
  { limits: { fileSize: MAX_AUDIO_BYTES } },
);

@Controller('songs')
export class SongsController {
  constructor(private songs: SongsService) {}

  @Get()
  findAll(@Query() query: SongQueryDto) {
    return this.songs.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.songs.findOne(id);
  }

  @Post()
  @AdminOnly()
  @UseInterceptors(songFiles)
  create(
    @Body() dto: CreateSongDto,
    @UploadedFiles()
    files: { audio?: Express.Multer.File[]; cover?: Express.Multer.File[] },
  ) {
    return this.songs.create(dto, files);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(songFiles)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSongDto,
    @UploadedFiles()
    files: { audio?: Express.Multer.File[]; cover?: Express.Multer.File[] },
  ) {
    return this.songs.update(id, dto, files);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id') id: string) {
    return this.songs.remove(id);
  }
}