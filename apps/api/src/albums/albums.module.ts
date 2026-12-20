import { Module } from '@nestjs/common';
import { UploadModule } from '../upload/upload.module';
import { AlbumsController } from './albums.controller';
import { AlbumsService } from './albums.service';

@Module({
  imports: [UploadModule],
  controllers: [AlbumsController],
  providers: [AlbumsService],
})
export class AlbumsModule {}