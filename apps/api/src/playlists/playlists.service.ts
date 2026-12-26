import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { songInclude, toDto } from '../songs/song.mapper';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';

const MAX_PLAYLISTS_PER_USER = 100;
const MAX_SONGS_PER_PLAYLIST = 500;

@Injectable()
export class PlaylistsService {
  constructor(private prisma: PrismaService) {}

  async listMine(userId: string, q: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.playlist.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        include: { _count: { select: { songs: true } } },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.playlist.count({ where: { userId } }),
    ]);
    return {
      data: rows.map(({ _count, ...p }) => ({ ...p, songCount: _count.songs })),
      meta: { page: q.page, limit: q.limit, total },
    };
  }

  async create(userId: string, dto: CreatePlaylistDto) {
    const count = await this.prisma.playlist.count({ where: { userId } });
    if (count >= MAX_PLAYLISTS_PER_USER) {
      throw new BadRequestException(`Mỗi người tối đa ${MAX_PLAYLISTS_PER_USER} playlist`);
    }
    return this.prisma.playlist.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        isPublic: dto.isPublic ?? false,
      },
    });
  }

  // viewerId là undefined nếu người xem là khách
  async findOne(id: string, viewerId?: string) {
    const playlist = await this.prisma.playlist.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true } },
        songs: {
          orderBy: [{ position: 'asc' }, { addedAt: 'asc' }],
          include: { song: { include: songInclude } },
        },
      },
    });
    // Riêng tư và không phải chủ: coi như không tồn tại (không lộ sự tồn tại)
    if (!playlist || (!playlist.isPublic && playlist.userId !== viewerId)) {
      throw new NotFoundException('Không tìm thấy playlist');
    }
    const { user, songs, ...rest } = playlist;
    return { ...rest, owner: user, songs: songs.map((ps) => toDto(ps.song)) };
  }

  async update(id: string, userId: string, dto: UpdatePlaylistDto) {
    await this.getOwned(id, userId);
    // Trường undefined nghĩa là giữ nguyên
    return this.prisma.playlist.update({
      where: { id },
      data: { name: dto.name, description: dto.description, isPublic: dto.isPublic },
    });
  }

  async remove(id: string, userId: string) {
    await this.getOwned(id, userId);
    await this.prisma.playlist.delete({ where: { id } }); // Cascade xóa luôn PlaylistSong
    return { success: true };
  }

  async addSong(id: string, userId: string, songId: string) {
    await this.getOwned(id, userId);
    const song = await this.prisma.song.findUnique({ where: { id: songId }, select: { id: true } });
    if (!song) throw new NotFoundException('Không tìm thấy bài hát');

    // Transaction tương tác: đọc, quyết định, rồi ghi. Bên trong chỉ dùng `tx`.
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.playlistSong.findUnique({
        where: { playlistId_songId: { playlistId: id, songId } },
      });
      if (existing) throw new ConflictException('Bài hát đã có trong playlist');

      const agg = await tx.playlistSong.aggregate({
        where: { playlistId: id },
        _max: { position: true },
        _count: true,
      });
      if (agg._count >= MAX_SONGS_PER_PLAYLIST) {
        throw new BadRequestException(`Mỗi playlist tối đa ${MAX_SONGS_PER_PLAYLIST} bài`);
      }

      await tx.playlistSong.create({
        data: { playlistId: id, songId, position: (agg._max.position ?? -1) + 1 },
      });
      await tx.playlist.update({ where: { id }, data: { updatedAt: new Date() } });
    });
    return { success: true };
  }

  async removeSong(id: string, userId: string, songId: string) {
    await this.getOwned(id, userId);

    await this.prisma.$transaction(async (tx) => {
      const row = await tx.playlistSong.findUnique({
        where: { playlistId_songId: { playlistId: id, songId } },
      });
      if (!row) throw new NotFoundException('Bài hát không có trong playlist');

      await tx.playlistSong.delete({
        where: { playlistId_songId: { playlistId: id, songId } },
      });
      // Dồn lại: các bài phía sau lùi lên một vị trí
      await tx.playlistSong.updateMany({
        where: { playlistId: id, position: { gt: row.position } },
        data: { position: { decrement: 1 } },
      });
      await tx.playlist.update({ where: { id }, data: { updatedAt: new Date() } });
    });
    return { success: true };
  }

  // Nhận TOÀN BỘ danh sách id theo thứ tự mới; phải là hoán vị đúng của danh sách hiện tại
  async reorder(id: string, userId: string, songIds: string[]) {
    await this.getOwned(id, userId);

    const current = await this.prisma.playlistSong.findMany({
      where: { playlistId: id },
      select: { songId: true },
    });
    const have = new Set(current.map((r) => r.songId));
    // songIds đã được DTO bảo đảm không trùng, nên đủ điều kiện khi cùng kích thước và cùng phần tử
    const samePermutation = songIds.length === have.size && songIds.every((s) => have.has(s));
    if (!samePermutation) {
      throw new ConflictException('Danh sách không khớp với playlist hiện tại, hãy tải lại');
    }

    await this.prisma.$transaction([
      ...songIds.map((songId, position) =>
        this.prisma.playlistSong.update({
          where: { playlistId_songId: { playlistId: id, songId } },
          data: { position },
        }),
      ),
      this.prisma.playlist.update({ where: { id }, data: { updatedAt: new Date() } }),
    ]);
    return { success: true };
  }

  // Kiểm tra quyền sở hữu cho mọi thao tác GHI
  private async getOwned(id: string, userId: string) {
    const playlist = await this.prisma.playlist.findUnique({
      where: { id },
      select: { id: true, userId: true, isPublic: true },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');
    if (playlist.userId !== userId) {
      throw playlist.isPublic
        ? new ForbiddenException('Bạn không phải chủ của playlist này')
        : new NotFoundException('Không tìm thấy playlist');
    }
    return playlist;
  }
}