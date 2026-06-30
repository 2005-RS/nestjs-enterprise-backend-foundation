import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { SortDirection } from '../../../../common/application/contracts/sorting.contract';
import { OffsetPaginationQueryDto } from '../../../../common/http/dtos/offset-pagination-query.dto';
import { UserStatus } from '../../domain/enums/user-status.enum';

export enum ListUsersSortBy {
  CreatedAt = 'createdAt',
  Email = 'email',
  Status = 'status',
}

export class ListUsersQueryDto extends OffsetPaginationQueryDto {
  @ApiPropertyOptional({
    enum: UserStatus,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({
    description: 'Partial email filter.',
    example: 'user@example.com',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  email?: string;

  @ApiPropertyOptional({
    enum: ListUsersSortBy,
    default: ListUsersSortBy.CreatedAt,
  })
  @IsOptional()
  @IsEnum(ListUsersSortBy)
  sortBy?: ListUsersSortBy;

  @ApiPropertyOptional({
    enum: SortDirection,
    default: SortDirection.Desc,
  })
  @IsOptional()
  @IsEnum(SortDirection)
  sortDirection?: SortDirection;
}
