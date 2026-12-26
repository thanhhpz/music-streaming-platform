import { ArrayMaxSize, ArrayUnique, IsArray, IsString } from 'class-validator';

export class ReorderDto {
  @IsArray()
  @ArrayUnique() // không cho trùng id
  @ArrayMaxSize(500)
  @IsString({ each: true })
  songIds: string[];
}