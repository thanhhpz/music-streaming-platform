import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminOnly } from '../common/decorators/admin-only.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { MAX_IMAGE_BYTES } from '../upload/upload.constants';
import { AlbumsService } from './albums.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';

const coverFile = FileInterceptor('cover', {
  limits: { fileSize: MAX_IMAGE_BYTES },
});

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

  @Post()
  @AdminOnly()
  @UseInterceptors(coverFile)
  create(@Body() dto: CreateAlbumDto, @UploadedFile() cover?: Express.Multer.File) {
    return this.albums.create(dto, cover);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(coverFile)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAlbumDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return this.albums.update(id, dto, cover);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id') id: string) {
    return this.albums.remove(id);
  }
}