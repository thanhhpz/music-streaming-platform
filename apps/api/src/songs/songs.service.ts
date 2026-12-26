import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SongQueryDto } from "./dto/song-query.dto";
import { UploadService } from "../upload/upload.service";
import { CreateSongDto } from "./dto/create-song.dto";
import { UpdateSongDto } from "./dto/update-song.dto";
import { songInclude, toDto } from "./song.mapper";

// moi bai hat tra ve nghe si, album, the loai
// const songInclude = {
//     artist: {
//         select: {
//             id: true,
//             name: true
//         }
//     },
//     album: {
//         select: {
//             id: true,
//             title: true,
//             coverUrl: true
//         }
//     },
//     genres: {
//         select: {
//             genre: {
//                 select: {
//                     id: true,
//                     name: true,
//                     slug: true
//                 }
//             }
//         }
//     },
// } satisfies Prisma.SongInclude;

// type SongWithRelations = Prisma.SongGetPayload<{ include: typeof songInclude }>;

// genres: [{ genre: {...} }] thành genres: [{...}] cho client de 
// const toDto = ({ genres, ...song }: SongWithRelations) => ({
//     ...song,
//     genres: genres.map((g) => g.genre),
// });

type SongFiles = {
    audio?: Express.Multer.File[];
    cover?: Express.Multer.File[];
};
@Injectable()
export class SongsService {
    constructor(
        private prisma: PrismaService,
        private upload: UploadService,
    ) { }

    async findAll(q: SongQueryDto) {
        // dieu kien loc la co genre thi chi lay bai co it nhat mot the loai khop voi slug
        const where: Prisma.SongWhereInput = q.genre
            ? { genres: { some: { genre: { slug: q.genre } } } }
            : {};

        const orderBy: Prisma.SongOrderByWithRelationInput = q.sort === 'popular' ? { playCount: 'desc' } : { createdAt: 'desc' };

        //chay 2 truy van trong 1 transaction de ket qua va tong so nhat quan
        const [songs, total] = await this.prisma.$transaction([
            this.prisma.song.findMany({
                where,
                orderBy,
                include: songInclude,
                skip: (q.page - 1) * q.limit,
                take: q.limit,
            }),
            this.prisma.song.count({ where }),
        ]);

        return {
            data: songs.map(toDto),
            meta: {
                page: q.page,
                limit: q.limit,
                total
            },
        };
    }

    async findOne(id: string) {
        const song = await this.prisma.song.findUnique({
            where: { id },
            include: songInclude,
        });
        if (!song) throw new NotFoundException('khong tim thay bai hat');
        return toDto(song);
    }

    async create(dto: CreateSongDto, files: SongFiles) {
        const audio = files.audio?.[0];
        const cover = files.cover?.[0];
        if (!audio) throw new BadRequestException('Thieu file audio');

        // 1 kiem tra moi thu re tien truoc
        this.upload.assertAudio(audio);
        if (cover) this.upload.assertImage(cover);
        const albumId = dto.albumId || null;
        const genreIds = dto.genreIds ? [...new Set(dto.genreIds)] : [];
        await this.assertRefs(dto.artistId, albumId, genreIds);

        // 2 upload
        const { url: audioUrl, duration } = await this.upload.uploadAudio(audio);
        const coverUrl = cover ? await this.upload.uploadImage(cover, 'music-app/covers') : null;

        // 3 ghi database
        const song = await this.prisma.song.create({
            data: {
                title: dto.title,
                lyrics: dto.lyrics,
                audioUrl,
                coverUrl,
                duration,
                artistId: dto.artistId,
                albumId,
                genres: { create: genreIds.map((genreId) => ({ genreId })) },
            },
            include: songInclude,
        });
        return toDto(song);
    }


    async update(id: string, dto: UpdateSongDto, files: SongFiles) {
    const existing = await this.prisma.song.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Không tìm thấy bài hát');

    const audio = files.audio?.[0];
    const cover = files.cover?.[0];
    if (audio) this.upload.assertAudio(audio);
    if (cover) this.upload.assertImage(cover);

    // Kiểm tra theo giá trị SAU KHI cập nhật (gộp dữ liệu cũ và mới)
    const artistId = dto.artistId ?? existing.artistId;
    const albumId =
      dto.albumId === undefined ? existing.albumId : dto.albumId || null;
    const genreIds = dto.genreIds ? [...new Set(dto.genreIds)] : undefined;
    await this.assertRefs(artistId, albumId, genreIds);

    const newAudio = audio ? await this.upload.uploadAudio(audio) : null;
    const newCover = cover
      ? await this.upload.uploadImage(cover, 'music-app/covers')
      : null;

    const song = await this.prisma.song.update({
      where: { id },
      data: {
        title: dto.title, // undefined nghĩa là "giữ nguyên"
        lyrics: dto.lyrics,
        artistId,
        albumId,
        ...(newAudio && { audioUrl: newAudio.url, duration: newAudio.duration }),
        ...(newCover && { coverUrl: newCover }),
        // Có gửi genreIds thì thay toàn bộ tập thể loại
        ...(genreIds && {
          genres: {
            deleteMany: {},
            create: genreIds.map((genreId) => ({ genreId })),
          },
        }),
      },
      include: songInclude,
    });
    return toDto(song);
  }


  async remove(id: string) {
    const existing = await this.prisma.song.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Khong tim thay bai hat');
    await this.prisma.song.delete({ where: { id } });
    return { success: true };
  }


  // Kiểm tra tính toàn vẹn: nghệ sĩ, album, thể loại phải tồn tại
  // và album phải thuộc đúng nghệ sĩ
  private async assertRefs(
    artistId: string,
    albumId: string | null,
    genreIds?: string[],
  ) {
    const artist = await this.prisma.artist.findUnique({
      where: { id: artistId },
      select: { id: true },
    });
    if (!artist) throw new BadRequestException('nghe si khong ton tai');

    if (albumId) {
      const album = await this.prisma.album.findUnique({
        where: { id: albumId },
        select: { artistId: true },
      });
      if (!album) throw new BadRequestException('album khong ton tai');
      if (album.artistId !== artistId) {
        throw new BadRequestException('album khong thuoc nghe si nay');
      }
    }

    if (genreIds?.length) {
      const count = await this.prisma.genre.count({
        where: { id: { in: genreIds } },
      });
      if (count !== genreIds.length) {
        throw new BadRequestException('co the loai khong ton tai');
      }
    }
  }
}