import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponseMetaDto } from '../../../../common/http/dtos/paginated-response-meta.dto';
import { PaginatedUsersResult } from '../../application/services/users-management.service';
import { UserResponseDto } from './user-response.dto';

export class PaginatedUsersResponseDto {
  @ApiProperty({
    type: [UserResponseDto],
  })
  items!: UserResponseDto[];

  @ApiProperty({
    type: PaginatedResponseMetaDto,
  })
  meta!: PaginatedResponseMetaDto;

  static fromResult(
    result: PaginatedUsersResult,
  ): PaginatedUsersResponseDto {
    return {
      items: result.items.map((item: PaginatedUsersResult['items'][number]) =>
        UserResponseDto.fromManagedUser(item),
      ),
      meta: PaginatedResponseMetaDto.fromMeta(result.meta),
    };
  }
}
