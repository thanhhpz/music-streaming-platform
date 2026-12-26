import { IsString, MinLength } from 'class-validator';

export class AddSongDto {
  @IsString()
  @MinLength(1)
  songId: string;
}