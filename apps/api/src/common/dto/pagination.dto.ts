import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationDto{
    @IsOptional()
    @Type(() => Number) // ep chuoi sang so
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(50) //chan nguoi dung xin qua nhieu dong 1 lan
    limit: number = 20;
}