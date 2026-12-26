import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { songInclude, toDto } from '../songs/song.mapper';

@Injectable()
export class LikesService {
  constructor(private prisma: PrismaService) {}

  async like(userId: string, songId: string) {
    const song = await this.prisma.song.findUnique({ where: { id: songId }, select: { id: true } });
    if (!song) throw new NotFoundException('Không tìm thấy bài hát');

    // Idempotent: thích lại thì bỏ qua, không lỗi (ON CONFLICT DO NOTHING)
    await this.prisma.likedSong.createMany({
      data: [{ userId, songId }],
      skipDuplicates: true,
    });
    return { liked: true };
  }

  async unlike(userId: string, songId: string) {
    // deleteMany không ném lỗi khi không có hàng nào khớp
    await this.prisma.likedSong.deleteMany({ where: { userId, songId } });
    return { liked: false };
  }

  // Chỉ trả danh sách id để frontend biết bài nào hiện tim (nhẹ, dùng ở mọi trang)
  async likedIds(userId: string) {
    const rows = await this.prisma.likedSong.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { songId: true },
      take: 5000, // trần an toàn
    });
    return rows.map((r) => r.songId);
  }

  async list(userId: string, q: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.likedSong.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { song: { include: songInclude } },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.likedSong.count({ where: { userId } }),
    ]);
    return {
      data: rows.map((r) => toDto(r.song)),
      meta: { page: q.page, limit: q.limit, total },
    };
  }
}