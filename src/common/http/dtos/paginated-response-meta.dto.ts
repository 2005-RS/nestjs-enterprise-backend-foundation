import { ApiProperty } from '@nestjs/swagger';
import { OffsetPaginationMeta } from '../../application/contracts/pagination.contract';

export class PaginatedResponseMetaDto {
  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalItems!: number;

  @ApiProperty()
  totalPages!: number;

  @ApiProperty()
  hasNextPage!: boolean;

  @ApiProperty()
  hasPreviousPage!: boolean;

  static fromMeta(
    meta: OffsetPaginationMeta,
  ): PaginatedResponseMetaDto {
    return {
      page: meta.page,
      limit: meta.limit,
      totalItems: meta.totalItems,
      totalPages: meta.totalPages,
      hasNextPage: meta.hasNextPage,
      hasPreviousPage: meta.hasPreviousPage,
    };
  }
}
