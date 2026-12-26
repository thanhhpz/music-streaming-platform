import { IsString, MinLength } from 'class-validator';

export class RecordPlayDto {
  @IsString()
  @MinLength(1)
  songId: string;
}