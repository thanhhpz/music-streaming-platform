import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';

@Injectable()
export class AlbumsService {
  constructor(
    private prisma: PrismaService,
    private upload: UploadService,
  ) {}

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
    if (!album) throw new NotFoundException('khong tim thay album');
    return album;
  }

  async create(dto: CreateAlbumDto, cover?: Express.Multer.File) {
    if (cover) this.upload.assertImage(cover);
    const artist = await this.prisma.artist.findUnique({
      where: { id: dto.artistId },
      select: { id: true },
    });
    if (!artist) throw new BadRequestException('nghe si khong ton tai');

    const coverUrl = cover
      ? await this.upload.uploadImage(cover, 'music-app/covers')
      : null;
    return this.prisma.album.create({
      data: {
        title: dto.title,
        artistId: dto.artistId,
        coverUrl,
        releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : null,
      },
    });
  }

  async update(id: string, dto: UpdateAlbumDto, cover?: Express.Multer.File) {
    const existing = await this.prisma.album.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('khong tim thay album');

    if (cover) this.upload.assertImage(cover);
    const coverUrl = cover
      ? await this.upload.uploadImage(cover, 'music-app/covers')
      : undefined;

    return this.prisma.album.update({
      where: { id },
      data: {
        title: dto.title,
        coverUrl,
        releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.album.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('khong tim thay album');
    // SetNull: bài hát trong album được giữ lại, chỉ mất liên kết album
    await this.prisma.album.delete({ where: { id } });
    return { success: true };
  }
}