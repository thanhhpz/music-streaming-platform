import { IsIn, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "../../common/dto/pagination.dto";

export class SongQueryDto extends PaginationDto{
    @IsOptional()
    @IsString()
    genre?: string; // slg the loai

    @IsOptional()
    @IsIn(['newest', 'popular'])
    sort: 'newest' | 'popular' = 'newest';
}