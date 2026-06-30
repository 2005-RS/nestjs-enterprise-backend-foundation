import { ApiProperty } from '@nestjs/swagger';
import { RoleAssignedPermission } from '../../application/services/role-permission-management.service';

export class AssignedPermissionResponseDto {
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

  static fromAssignedPermission(
    permission: RoleAssignedPermission,
  ): AssignedPermissionResponseDto {
    return {
      id: permission.id,
      code: permission.code,
      name: permission.name,
      description: permission.description,
    };
  }
}
