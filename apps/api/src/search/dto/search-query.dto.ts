import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export const SEARCH_TYPES = ['all', 'songs', 'artists', 'albums'] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

export class SearchQueryDto extends PaginationDto {
  // trim trước rồi mới kiểm tra, nên chuỗi toàn dấu cách bị từ chối
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q: string;

  @IsOptional()
  @IsIn(SEARCH_TYPES)
  type: SearchType = 'all';
}