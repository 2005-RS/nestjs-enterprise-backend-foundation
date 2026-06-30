import { ApiProperty } from '@nestjs/swagger';
import { ManagedUser } from '../../application/services/users-management.service';

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  tokenVersion!: number;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;

  static fromManagedUser(user: ManagedUser): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      status: user.status,
      tokenVersion: user.tokenVersion,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
