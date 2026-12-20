import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateAlbumDto } from './create-album.dto';

// Không cho đổi nghệ sĩ của album (tránh làm lệch với các bài hát trong album)
export class UpdateAlbumDto extends PartialType(
  OmitType(CreateAlbumDto, ['artistId'] as const),
) {}