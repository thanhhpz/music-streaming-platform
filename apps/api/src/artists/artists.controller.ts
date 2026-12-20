import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ArtistsService } from './artists.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { MAX_IMAGE_BYTES } from '../upload/upload.constants';
import { AdminOnly } from '../common/decorators/admin-only.decorator';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';

const imageFile = FileInterceptor('image', {
  limits: { fileSize: MAX_IMAGE_BYTES },
});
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
  
  
  @Post()
  @AdminOnly()
  @UseInterceptors(imageFile)
  create(@Body() dto: CreateArtistDto, @UploadedFile() image?: Express.Multer.File) {
    return this.artists.create(dto, image);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(imageFile)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateArtistDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.artists.update(id, dto, image);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id') id: string) {
    return this.artists.remove(id);
  }
}