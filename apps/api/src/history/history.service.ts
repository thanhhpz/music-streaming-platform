import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { songInclude, toDto } from '../songs/song.mapper';

// Một người chỉ được tính một lượt nghe cho mỗi bài trong khoảng này
const COOLDOWN_MS = 30_000;

@Injectable()
export class HistoryService {
  constructor(private prisma: PrismaService) {}

  async record(userId: string, songId: string) {
    const song = await this.prisma.song.findUnique({ where: { id: songId }, select: { id: true } });
    if (!song) throw new NotFoundException('Không tìm thấy bài hát');

    // Chống spam: đã tính lượt nghe bài này gần đây thì bỏ qua (không phải lỗi)
    const recent = await this.prisma.listeningHistory.findFirst({
      where: { userId, songId, playedAt: { gt: new Date(Date.now() - COOLDOWN_MS) } },
      select: { id: true },
    });
    if (recent) return { counted: false };

    // Ghi lịch sử và tăng bộ đếm trong CÙNG một transaction;
    // increment được database thực hiện nguyên tử, không mất lượt khi nhiều người nghe cùng lúc
    await this.prisma.$transaction([
      this.prisma.listeningHistory.create({ data: { userId, songId } }),
      this.prisma.song.update({
        where: { id: songId },
        data: { playCount: { increment: 1 } },
      }),
    ]);
    return { counted: true };
  }

  async list(userId: string, q: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.listeningHistory.findMany({
        where: { userId },
        orderBy: { playedAt: 'desc' },
        include: { song: { include: songInclude } },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.listeningHistory.count({ where: { userId } }),
    ]);
    return {
      data: rows.map((r) => ({ id: r.id, playedAt: r.playedAt, song: toDto(r.song) })),
      meta: { page: q.page, limit: q.limit, total },
    };
  }
}