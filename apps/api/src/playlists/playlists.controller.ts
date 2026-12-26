import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AddSongDto } from './dto/add-song.dto';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { ReorderDto } from './dto/reorder.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';
import { PlaylistsService } from './playlists.service';

@Controller('playlists')
export class PlaylistsController {
  constructor(private playlists: PlaylistsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  listMine(@CurrentUser('id') userId: string, @Query() q: PaginationDto) {
    return this.playlists.listMine(userId, q);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser('id') userId: string, @Body() dto: CreatePlaylistDto) {
    return this.playlists.create(userId, dto);
  }

  // Khách cũng xem được playlist công khai
  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  findOne(@Param('id') id: string, @CurrentUser('id') viewerId?: string) {
    return this.playlists.findOne(id, viewerId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdatePlaylistDto,
  ) {
    return this.playlists.update(id, userId, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.playlists.remove(id, userId);
  }

  @Post(':id/songs')
  @UseGuards(JwtAuthGuard)
  addSong(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AddSongDto,
  ) {
    return this.playlists.addSong(id, userId, dto.songId);
  }

  @Patch(':id/songs/reorder')
  @UseGuards(JwtAuthGuard)
  reorder(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: ReorderDto,
  ) {
    return this.playlists.reorder(id, userId, dto.songIds);
  }

  @Delete(':id/songs/:songId')
  @UseGuards(JwtAuthGuard)
  removeSong(
    @Param('id') id: string,
    @Param('songId') songId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.playlists.removeSong(id, userId, songId);
  }
}