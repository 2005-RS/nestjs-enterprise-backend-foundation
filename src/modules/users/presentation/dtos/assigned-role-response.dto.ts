import { ApiProperty } from '@nestjs/swagger';
import { UserAssignedRole } from '../../application/services/user-role-management.service';

export class AssignedRoleResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  code!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({
    nullable: true,
  })
  description!: string | null;

  static fromAssignedRole(
    role: UserAssignedRole,
  ): AssignedRoleResponseDto {
    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
    };
  }
}
