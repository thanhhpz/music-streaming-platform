import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('genres')
export class GenresController {
  constructor(private prisma: PrismaService) {}

  @Get()
  findAll() {
    return this.prisma.genre.findMany({ orderBy: { name: 'asc' } });
  }
}