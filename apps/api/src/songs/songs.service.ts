import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SongQueryDto } from "./dto/song-query.dto";

// moi bai hat tra ve nghe si, album, the loai
const songInclude = {
    artist: {
        select:{
            id: true,
            name: true
        }
    },
    album: {
        select:{
            id: true,
            title: true,
            coverUrl: true
        }
    },
    genres: {
        select:{
            genre:{
                select:{
                    id: true,
                    name: true,
                    slug: true
                }
            }
        }
    },
} satisfies Prisma.SongInclude;

type SongWithRelations = Prisma.SongGetPayload<{ include: typeof songInclude }>;

// genres: [{ genre: {...} }] thành genres: [{...}] cho client de 
const toDto = ({genres, ...song}: SongWithRelations) => ({
    ...song,
    genres: genres.map((g) => g.genre),
});

@Injectable()
export class SongsService {
    constructor(
        private prisma: PrismaService
    ){}
    
    async findAll(q: SongQueryDto){
        // dieu kien loc la co genre thi chi lay bai co it nhat mot the loai khop voi slug
        const where: Prisma.SongWhereInput = q.genre
        ? {genres: {some: {genre: {slug: q.genre}}}}
        : {};

        const orderBy: Prisma.SongOrderByWithRelationInput = q.sort === 'popular' ? {playCount: 'desc'} : {createdAt: 'desc'};

        //chay 2 truy van trong 1 transaction de ket qua va tong so nhat quan
        const [songs, total] = await this.prisma.$transaction([
            this.prisma.song.findMany({
                where,
                orderBy,
                include: songInclude,
                skip: (q.page - 1)*q.limit,
                take: q.limit,
            }),
            this.prisma.song.count({where}),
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

    async findOne(id: string){
        const song = await this.prisma.song.findUnique({
            where: {id},
            include: songInclude,
        });
        if (!song) throw new NotFoundException('khong tim thay bai hat');
        return toDto(song);
    }
}