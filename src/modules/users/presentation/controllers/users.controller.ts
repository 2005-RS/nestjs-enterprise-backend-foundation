import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { CurrentUser } from '../../../../common/auth/decorators/current-user.decorator';
import { Roles } from '../../../../common/auth/decorators/roles.decorator';
import { AuthGuard } from '../../../../common/auth/guards/auth.guard';
import { RolesGuard } from '../../../../common/auth/guards/roles.guard';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { createActorRequestContext } from '../../../../common/http/utils/create-actor-request-context.util';
import { SystemRoleCodes } from '../../../roles/domain/constants/system-role-codes';
import { CurrentUserProfileService } from '../../application/services/current-user-profile.service';
import { UserRoleManagementService } from '../../application/services/user-role-management.service';
import { UsersManagementService } from '../../application/services/users-management.service';
import { AssignedRoleResponseDto } from '../dtos/assigned-role-response.dto';
import { CreateUserDto } from '../dtos/create-user.dto';
import { CurrentUserResponseDto } from '../dtos/current-user-response.dto';
import { ListUsersQueryDto } from '../dtos/list-users-query.dto';
import { PaginatedUsersResponseDto } from '../dtos/paginated-users-response.dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('Users')
@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly currentUserProfileService: CurrentUserProfileService,
    private readonly usersManagementService: UsersManagementService,
    private readonly userRoleManagementService: UserRoleManagementService,
  ) {}

  @Get('me')
  @ApiOperation({
    summary: 'Get the authenticated user profile.',
  })
  @ApiOkResponse({
    type: CurrentUserResponseDto,
  })
  async getCurrentUser(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<CurrentUserResponseDto> {
    const profile =
      await this.currentUserProfileService.getProfile(currentUser);

    return CurrentUserResponseDto.fromProfile(profile);
  }

  @Post()
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'Create a user in the identity management core.',
  })
  @ApiCreatedResponse({
    type: UserResponseDto,
  })
  async createUser(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<UserResponseDto> {
    const user = await this.usersManagementService.createUser(
      {
        email: createUserDto.email,
        password: createUserDto.password,
      },
      createActorRequestContext(request, currentUser),
    );

    return UserResponseDto.fromManagedUser(user);
  }

  @Get()
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'List users with reusable pagination, filtering, and sorting contracts.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['pending', 'active', 'inactive', 'suspended'],
  })
  @ApiQuery({
    name: 'email',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['createdAt', 'email', 'status'],
  })
  @ApiQuery({
    name: 'sortDirection',
    required: false,
    enum: ['asc', 'desc'],
  })
  @ApiOkResponse({
    type: PaginatedUsersResponseDto,
  })
  async listUsers(
    @Query() query: ListUsersQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    const result = await this.usersManagementService.listUsers({
      page: query.page,
      limit: query.limit,
      status: query.status,
      email: query.email,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
    });

    return PaginatedUsersResponseDto.fromResult(result);
  }

  @Get(':userId')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'Get a user by id.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiOkResponse({
    type: UserResponseDto,
  })
  async getUserById(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
  ): Promise<UserResponseDto> {
    const user = await this.usersManagementService.getUserById(userId);

    return UserResponseDto.fromManagedUser(user);
  }

  @Patch(':userId/activate')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'Activate a user identity.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiOkResponse({
    type: UserResponseDto,
  })
  async activateUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<UserResponseDto> {
    const user = await this.usersManagementService.activateUser(
      userId,
      createActorRequestContext(request, currentUser),
    );

    return UserResponseDto.fromManagedUser(user);
  }

  @Patch(':userId/deactivate')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'Deactivate a user identity and revoke active sessions.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiOkResponse({
    type: UserResponseDto,
  })
  async deactivateUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<UserResponseDto> {
    const user = await this.usersManagementService.deactivateUser(
      userId,
      createActorRequestContext(request, currentUser),
    );

    return UserResponseDto.fromManagedUser(user);
  }

  @Delete(':userId')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Soft delete a user identity and revoke active sessions.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiNoContentResponse()
  async softDeleteUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<void> {
    await this.usersManagementService.softDeleteUser(
      userId,
      createActorRequestContext(request, currentUser),
    );
  }

  @Get(':userId/roles')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'List roles assigned to a user.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiOkResponse({
    type: [AssignedRoleResponseDto],
  })
  async listRolesForUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
  ): Promise<AssignedRoleResponseDto[]> {
    const roles = await this.userRoleManagementService.listRoles(userId);

    return roles.map((role) =>
      AssignedRoleResponseDto.fromAssignedRole(role),
    );
  }

  @Post(':userId/roles/:roleId')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @ApiOperation({
    summary: 'Assign a role to a user.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiParam({
    name: 'roleId',
  })
  @ApiCreatedResponse({
    type: AssignedRoleResponseDto,
  })
  async assignRoleToUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
    @Param('roleId', new ParseUUIDPipe({ version: '4' })) roleId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<AssignedRoleResponseDto> {
    const role = await this.userRoleManagementService.assignRole(
      userId,
      roleId,
      createActorRequestContext(request, currentUser),
    );

    return AssignedRoleResponseDto.fromAssignedRole(role);
  }

  @Delete(':userId/roles/:roleId')
  @Roles(SystemRoleCodes.PlatformAdmin)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a role from a user.',
  })
  @ApiParam({
    name: 'userId',
  })
  @ApiParam({
    name: 'roleId',
  })
  @ApiNoContentResponse()
  async removeRoleFromUser(
    @Param('userId', new ParseUUIDPipe({ version: '4' })) userId: string,
    @Param('roleId', new ParseUUIDPipe({ version: '4' })) roleId: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Req() request: Request,
  ): Promise<void> {
    await this.userRoleManagementService.removeRole(
      userId,
      roleId,
      createActorRequestContext(request, currentUser),
    );
  }
}
