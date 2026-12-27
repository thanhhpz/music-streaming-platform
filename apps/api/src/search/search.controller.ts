import { Controller, Get, Query } from '@nestjs/common';
import { SearchQueryDto } from './dto/search-query.dto';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private search: SearchService) {}

  // Công khai: khách cũng tìm được
  @Get()
  find(@Query() query: SearchQueryDto) {
    return this.search.search(query);
  }
}