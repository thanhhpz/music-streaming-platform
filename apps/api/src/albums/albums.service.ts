import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class AlbumsService {
  constructor(private prisma: PrismaService) {}

  async findAll(q: PaginationDto) {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.album.findMany({
        orderBy: { createdAt: 'desc' },
        include: { artist: { select: { id: true, name: true } } },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.album.count(),
    ]);
    return { data, meta: { page: q.page, limit: q.limit, total } };
  }

  async findOne(id: string) {
    const album = await this.prisma.album.findUnique({
      where: { id },
      include: {
        artist: { select: { id: true, name: true } },
        songs: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!album) throw new NotFoundException('Không tìm thấy album');
    return album;
  }
}