import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health/health.controller';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { SongsModule } from './songs/songs.module';
import { ArtistsModule } from './artists/artists.module';
import { AlbumsModule } from './albums/albums.module';
import { GenresModule } from './genres/genres.module';
import { AuthModule } from './auth/auth.module';
import { LikesModule } from './likes/likes.module';
import { HistoryModule } from './history/history.module';
import { PlaylistsModule } from './playlists/playlists.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), 
    AuthModule,
    PrismaModule,
    SongsModule,
    ArtistsModule,
    AlbumsModule,
    GenresModule,
    LikesModule,
    HistoryModule,
    PlaylistsModule,
    SearchModule
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
