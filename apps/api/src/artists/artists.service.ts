import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ArtistsService {
  constructor(private prisma: PrismaService) {}

  async findAll(q: PaginationDto) {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.artist.findMany({
        orderBy: { name: 'asc' },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.artist.count(),
    ]);
    return { data, meta: { page: q.page, limit: q.limit, total } };
  }

  async findOne(id: string) {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
      include: {
        albums: { orderBy: { releaseDate: 'desc' } },
        songs: {
          orderBy: { playCount: 'desc' },
          take: 10, // 10 bài nổi bật
          include: { album: { select: { id: true, title: true, coverUrl: true } } },
        },
      },
    });
    if (!artist) throw new NotFoundException('Không tìm thấy nghệ sĩ');
    return artist;
  }
}