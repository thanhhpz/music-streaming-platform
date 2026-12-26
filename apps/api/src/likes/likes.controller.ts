import { Controller, Delete, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { LikesService } from './likes.service';

// Không có tiền tố ở @Controller vì ta có hai nhóm đường dẫn: songs/:id/like và me/likes
@Controller()
@UseGuards(JwtAuthGuard) // mọi route ở đây đều cần đăng nhập
export class LikesController {
  constructor(private likes: LikesService) {}

  @Post('songs/:id/like')
  @HttpCode(200)
  like(@CurrentUser('id') userId: string, @Param('id') songId: string) {
    return this.likes.like(userId, songId);
  }

  @Delete('songs/:id/like')
  unlike(@CurrentUser('id') userId: string, @Param('id') songId: string) {
    return this.likes.unlike(userId, songId);
  }

  @Get('me/likes/ids')
  ids(@CurrentUser('id') userId: string) {
    return this.likes.likedIds(userId);
  }

  @Get('me/likes')
  list(@CurrentUser('id') userId: string, @Query() q: PaginationDto) {
    return this.likes.list(userId, q);
  }
}