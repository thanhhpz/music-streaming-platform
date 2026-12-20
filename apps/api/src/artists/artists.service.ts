import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';

@Injectable()
export class ArtistsService {
  constructor(
    private prisma: PrismaService,
    private upload: UploadService,
  ) {}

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
          take: 10,
          include: { album: { select: { id: true, title: true, coverUrl: true } } },
        },
      },
    });
    if (!artist) throw new NotFoundException('khong tim thay nghe si');
    return artist;
  }

  async create(dto: CreateArtistDto, image?: Express.Multer.File) {
    if (image) this.upload.assertImage(image);
    const imageUrl = image
      ? await this.upload.uploadImage(image, 'music-app/artists')
      : null;
    return this.prisma.artist.create({
      data: { name: dto.name, bio: dto.bio, imageUrl },
    });
  }

  async update(id: string, dto: UpdateArtistDto, image?: Express.Multer.File) {
    const existing = await this.prisma.artist.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('khong tim thay nghe si');

    if (image) this.upload.assertImage(image);
    const imageUrl = image
      ? await this.upload.uploadImage(image, 'music-app/artists')
      : undefined; // undefined: giữ ảnh cũ

    return this.prisma.artist.update({
      where: { id },
      data: { name: dto.name, bio: dto.bio, imageUrl },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.artist.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('khong tim thay nghe si');
    // Cascade: xóa nghệ sĩ thì album và bài hát của họ cũng bị xóa
    await this.prisma.artist.delete({ where: { id } });
    return { success: true };
  }
}