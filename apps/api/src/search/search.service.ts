import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { songInclude, toDto } from '../songs/song.mapper';
import { SearchQueryDto } from './dto/search-query.dto';
import { buildTsQuery, orderByIds } from './search.util';

type Kind = 'songs' | 'artists' | 'albums';

// Tab "Tất cả" chỉ lấy vài kết quả đầu của mỗi nhóm
const PREVIEW_LIMIT = 5;

// Tên bảng và cột phụ chỉ lấy từ bảng tra này, KHÔNG BAO GIỜ từ đầu vào người dùng,
// nên dùng Prisma.raw (chèn nguyên văn vào SQL) là an toàn.
const TABLES: Record<Kind, { table: Prisma.Sql; tieBreak: Prisma.Sql }> = {
  songs: { table: Prisma.raw('"Song"'), tieBreak: Prisma.raw('t."playCount" DESC') },
  artists: { table: Prisma.raw('"Artist"'), tieBreak: Prisma.raw('t."name" ASC') },
  albums: { table: Prisma.raw('"Album"'), tieBreak: Prisma.raw('t."createdAt" DESC') },
};

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(q: SearchQueryDto) {
    const tsquery = buildTsQuery(q.q);
    const preview = q.type === 'all';
    const page = preview ? 1 : q.page;
    const limit = preview ? PREVIEW_LIMIT : q.limit;
    const wants = (kind: Kind) => q.type === 'all' || q.type === kind;

    // Ba nhóm tìm song song; nhóm không được yêu cầu là undefined (không xuất hiện trong JSON)
    const [songs, artists, albums] = await Promise.all([
      wants('songs') ? this.songs(tsquery, page, limit) : undefined,
      wants('artists') ? this.artists(tsquery, page, limit) : undefined,
      wants('albums') ? this.albums(tsquery, page, limit) : undefined,
    ]);
    return { query: q.q, songs, artists, albums };
  }

  // Bước 1: SQL thô chỉ trả id đã xếp hạng và tổng số
  private async rank(kind: Kind, tsquery: string | null, page: number, limit: number) {
    if (!tsquery) return { ids: [] as string[], total: 0 };

    const { table, tieBreak } = TABLES[kind];
    // Bỏ dấu câu truy vấn bằng đúng hàm đã bỏ dấu dữ liệu; ${tsquery} là THAM SỐ (không nối chuỗi)
    const query = Prisma.sql`to_tsquery('simple', f_unaccent(${tsquery}::text))`;
    const skip = (page - 1) * limit;

    const [rows, counts] = await Promise.all([
      this.prisma.$queryRaw<{ id: string }[]>`
        SELECT t.id FROM ${table} t
        WHERE t."searchVector" @@ ${query}
        ORDER BY ts_rank(t."searchVector", ${query}) DESC, ${tieBreak}, t.id
        LIMIT ${limit}::int OFFSET ${skip}::int`,
      this.prisma.$queryRaw<{ total: number }[]>`
        SELECT COUNT(*)::int AS total FROM ${table} t
        WHERE t."searchVector" @@ ${query}`, // ::int vì COUNT trả bigint (JS nhận về BigInt)
    ]);
    return { ids: rows.map((r) => r.id), total: counts[0]?.total ?? 0 };
  }

  // Bước 2: nạp bản ghi đầy đủ bằng Prisma, rồi xếp lại theo thứ tự xếp hạng
  private async songs(tsquery: string | null, page: number, limit: number) {
    const { ids, total } = await this.rank('songs', tsquery, page, limit);
    const rows = ids.length
      ? await this.prisma.song.findMany({ where: { id: { in: ids } }, include: songInclude })
      : [];
    return { data: orderByIds(ids, rows).map(toDto), meta: { page, limit, total } };
  }

  private async artists(tsquery: string | null, page: number, limit: number) {
    const { ids, total } = await this.rank('artists', tsquery, page, limit);
    const rows = ids.length
      ? await this.prisma.artist.findMany({ where: { id: { in: ids } } })
      : [];
    return { data: orderByIds(ids, rows), meta: { page, limit, total } };
  }

  private async albums(tsquery: string | null, page: number, limit: number) {
    const { ids, total } = await this.rank('albums', tsquery, page, limit);
    const rows = ids.length
      ? await this.prisma.album.findMany({
          where: { id: { in: ids } },
          include: { artist: { select: { id: true, name: true } } },
        })
      : [];
    return { data: orderByIds(ids, rows), meta: { page, limit, total } };
  }
}