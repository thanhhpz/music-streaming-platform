import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

// Seed chạy ngoài NestJS nên tự tạo PrismaClient (vẫn cần adapter như Prisma 7 yêu cầu)
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Nhạc thử nghiệm miễn phí của SoundHelix, chỉ dùng khi phát triển.
// Sau này thay bằng nhạc thật upload qua trang admin.
const audio = (n: number) =>
  `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;

const genres = [
  { name: 'Electronic', slug: 'electronic' },
  { name: 'Lofi', slug: 'lofi' },
  { name: 'Pop', slug: 'pop' },
];

const catalog = [
  {
    artist: 'Aurora Sky',
    bio: 'Nghệ sĩ điện tử mẫu cho dữ liệu demo.',
    album: 'Midnight Signals',
    genre: 'electronic',
    songs: ['Neon Rain', 'Static Dreams', 'Afterglow'],
  },
  {
    artist: 'Lofi Garden',
    bio: 'Nhạc lofi thư giãn, dữ liệu demo.',
    album: 'Rainy Window',
    genre: 'lofi',
    songs: ['Warm Tea', 'Paper Lanterns', 'Slow Morning'],
  },
  {
    artist: 'Mira Vale',
    bio: 'Ca sĩ pop mẫu cho dữ liệu demo.',
    album: 'Golden Hour',
    genre: 'pop',
    songs: ['Sunny Side', 'Take Me Home', 'Daylight'],
  },
];

async function main() {
  // Xóa theo thứ tự (bảng con trước, bảng cha sau) để chạy seed nhiều lần không bị trùng
  await prisma.songGenre.deleteMany();
  await prisma.song.deleteMany();
  await prisma.album.deleteMany();
  await prisma.artist.deleteMany();
  await prisma.genre.deleteMany();

  await prisma.genre.createMany({ data: genres });

  let n = 1;
  for (const item of catalog) {
    const artist = await prisma.artist.create({
      data: { name: item.artist, bio: item.bio },
    });
    const album = await prisma.album.create({
      data: {
        title: item.album,
        artistId: artist.id,
        releaseDate: new Date('2025-01-01'),
      },
    });

    for (const title of item.songs) {
      await prisma.song.create({
        data: {
          title,
          audioUrl: audio(n++),
          duration: 300, // tạm ước chừng; sau này đọc duration thật khi upload
          playCount: Math.floor(Math.random() * 1000),
          artistId: artist.id,
          albumId: album.id,
          // Tạo luôn dòng trong bảng nối, gắn với thể loại có sẵn theo slug
          genres: { create: { genre: { connect: { slug: item.genre } } } },
        },
      });
    }
  }

  console.log('Seed xong: 3 nghệ sĩ, 3 album, 9 bài hát');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());