import { PartialType } from '@nestjs/mapped-types';
import { CreateSongDto } from './create-song.dto';

// Mọi trường của CreateSongDto thành tùy chọn, giữ nguyên các luật kiểm tra
export class UpdateSongDto extends PartialType(CreateSongDto) {}