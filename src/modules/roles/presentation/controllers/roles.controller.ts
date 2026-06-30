import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { CurrentUser } from '../../../../common/auth/decorators/current-user.decorator';
import { Roles } from '../../../../common/auth/decorators/roles.decorator';
import { AuthGuard } from '../../../../common/auth/guards/auth.guard';
import { RolesGuard } from '../../../../common/auth/guards/roles.guard';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { createActorRequestContext } from '../../../../common/http/utils/create-actor-request-context.util';
import { RolePermissionManagementService } from '../../application/services/role-permission-management.service';
import { SystemRoleCodes } from '../../domain/constants/system-role-codes';
import { AssignedPermissionResponseDto } from '../dtos/assigned-permission-response.dto';

@ApiTags('Roles')
@Controller('roles')
@Roles(SystemRoleCodes.PlatformAdmin)
@UseGuards(AuthGuard, RolesGuard)
export class RolesController {
  constructor(
    private readonly rolePermissionManagementService: RolePermissionManagementService,
  ) {}

  @Get(':roleId/permissions')
  @ApiOperation({
    summary: 'List permissions assigned to a role.',
  })
  @ApiParam({
    name: 'roleId',
  })
  @ApiOkResponse({
    type: [AssignedPermissionResponseDto],
  })
  async listPermissionsForRole(
    @Param('roleId', new ParseUUIDPipe({ version: '4' })) roleId: string,
  ): Promise<AssignedPermissionResponseDto[]> {
    const permissions =
      await this.rolePermissionManagementService.listPermissions(roleId);

    return permissions.map((permission) =>
      AssignedPermissionResponseDto.fromAssignedPermission(permission),
    );
  }

  @Post(':roleId/permissions/:permissionId')
  @ApiOperation({
    summary: 'Assign a permission to a role.',
  })
  @ApiParam({
    name: 'roleId',
  })
  @ApiParam({
    name: 'permissionId',
  })
  @ApiCreatedResponse({
    type: AssignedPermissionResponseDto,
  })
  async assignPermissionToRole(
    @Param('roleId', new ParseUUIDPipe({ version: '4' })) roleId: string,
    @Param('permissionId', new ParseUUIDPipe({ version: '4' }))
    permissionId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<AssignedPermissionResponseDto> {
    const permission =
      await this.rolePermissionManagementService.assignPermission(
        roleId,
        permissionId,
        createActorRequestContext(request, currentUser),
      );

    return AssignedPermissionResponseDto.fromAssignedPermission(
      permission,
    );
  }

  @Delete(':roleId/permissions/:permissionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a permission from a role.',
  })
  @ApiParam({
    name: 'roleId',
  })
  @ApiParam({
    name: 'permissionId',
  })
  @ApiNoContentResponse()
  async removePermissionFromRole(
    @Param('roleId', new ParseUUIDPipe({ version: '4' })) roleId: string,
    @Param('permissionId', new ParseUUIDPipe({ version: '4' }))
    permissionId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<void> {
    await this.rolePermissionManagementService.removePermission(
      roleId,
      permissionId,
      createActorRequestContext(request, currentUser),
    );
  }
}
