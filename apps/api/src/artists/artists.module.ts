import { Module } from '@nestjs/common';
import { ArtistsController } from './artists.controller';
import { ArtistsService } from './artists.service';
import { UploadModule } from '../upload/upload.module';

@Module({
    imports: [
        UploadModule,
    ],
  controllers: [ArtistsController],
  providers: [ArtistsService],
})
export class ArtistsModule {}