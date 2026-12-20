import { Transform } from 'class-transformer';
import { IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSongDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsString()
  artistId: string;

  @IsOptional()
  @IsString()
  albumId?: string; // chuỗi rỗng nghĩa là "không thuộc album nào"

  @IsOptional()
  @IsString()
  @MaxLength(20000)
  lyrics?: string;

  // multipart: 1 giá trị thành chuỗi, nhiều giá trị thành mảng, nên chuẩn hóa về mảng.
  // Vắng mặt thì giữ undefined (để PATCH không vô tình xóa hết thể loại).
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined ? undefined : Array.isArray(value) ? value : value === '' ? [] : [value],
  )
  @IsArray()
  @IsString({ each: true })
  genreIds?: string[];
}