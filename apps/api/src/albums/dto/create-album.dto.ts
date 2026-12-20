import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAlbumDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsString()
  artistId: string;

  @IsOptional()
  @IsDateString()
  releaseDate?: string; // ví dụ 2025-01-31
}