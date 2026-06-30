import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  buildOffsetPaginationMeta,
  OffsetPaginationQuery,
  PaginatedResult,
} from '../../../../common/application/contracts/pagination.contract';
import { SortDirection } from '../../../../common/application/contracts/sorting.contract';
import { ActorRequestContext } from '../../../../common/application/interfaces/actor-request-context.interface';
import { ApplicationTransactionManager } from '../../../../common/application/transactions/application-transaction-manager';
import { RefreshTokenRepository } from '../../../auth/application/repositories/refresh-token.repository';
import { PasswordHashingService } from '../../../auth/application/services/password-hashing.service';
import { UserStatus } from '../../domain/enums/user-status.enum';
import {
  UserListSortField,
  UserRepository,
  UserRepositoryRecord,
} from '../repositories/user.repository';
import { UserManagementEventPublisher } from '../events/user-management-event.publisher';

export interface ManagedUser {
  id: string;
  email: string;
  status: UserStatus;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserCommand {
  email: string;
  password: string;
}

export interface ListUsersQuery extends OffsetPaginationQuery {
  status?: UserStatus;
  email?: string;
  sortBy?: UserListSortField;
  sortDirection?: SortDirection;
}

export type PaginatedUsersResult = PaginatedResult<ManagedUser>;

@Injectable()
export class UsersManagementService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHashingService: PasswordHashingService,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly applicationTransactionManager: ApplicationTransactionManager,
    private readonly userManagementEventPublisher: UserManagementEventPublisher,
  ) {}

  async createUser(
    command: CreateUserCommand,
    context: ActorRequestContext,
  ): Promise<ManagedUser> {
    const existingUser = await this.userRepository.findByEmail(command.email, {
      withDeleted: true,
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with the same email already exists.',
      );
    }

    const passwordHash = await this.passwordHashingService.hash(
      command.password,
    );
    const createdUser = await this.userRepository.save({
      email: command.email,
      passwordHash,
      status: UserStatus.Pending,
      tokenVersion: 0,
    });

    await this.userManagementEventPublisher.publish({
      type: 'user.created',
      userId: createdUser.id,
      email: createdUser.email,
      status: createdUser.status,
      occurredAt: new Date(),
      context,
    });

    return this.toManagedUser(createdUser);
  }

  async getUserById(userId: string): Promise<ManagedUser> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User was not found.');
    }

    return this.toManagedUser(user);
  }

  async listUsers(query: ListUsersQuery): Promise<PaginatedUsersResult> {
    const offset = (query.page - 1) * query.limit;
    const [users, totalItems] = await Promise.all([
      this.userRepository.list({
        limit: query.limit,
        offset,
        filters: {
          status: query.status,
          email: query.email,
        },
        sort: {
          field: query.sortBy ?? 'createdAt',
          direction: query.sortDirection ?? SortDirection.Desc,
        },
      }),
      this.userRepository.count({
        filters: {
          status: query.status,
          email: query.email,
        },
      }),
    ]);

    return {
      items: users.map((user) => this.toManagedUser(user)),
      meta: buildOffsetPaginationMeta(query, totalItems),
    };
  }

  async activateUser(
    userId: string,
    context: ActorRequestContext,
  ): Promise<ManagedUser> {
    const user = await this.requireUser(userId);

    if (user.status === UserStatus.Active) {
      throw new ConflictException('User is already active.');
    }

    await this.userRepository.updateStatus(user.id, UserStatus.Active);
    const updatedUser = await this.requireUser(user.id);

    await this.userManagementEventPublisher.publish({
      type: 'user.activated',
      userId: updatedUser.id,
      email: updatedUser.email,
      occurredAt: new Date(),
      context,
    });

    return this.toManagedUser(updatedUser);
  }

  async deactivateUser(
    userId: string,
    context: ActorRequestContext,
  ): Promise<ManagedUser> {
    const user = await this.requireUser(userId);

    if (user.status === UserStatus.Inactive) {
      throw new ConflictException('User is already inactive.');
    }

    const revokedAt = new Date();

    await this.applicationTransactionManager.runInTransaction(
      async (transactionContext) => {
        await this.userRepository.updateAccessState(
          user.id,
          {
            status: UserStatus.Inactive,
            tokenVersion: user.tokenVersion + 1,
          },
          transactionContext,
        );
        await this.refreshTokenRepository.revokeActiveByUserId(
          {
            userId: user.id,
            revokedAt,
            revokedIp: context.ip,
            revokedUserAgent: context.userAgent,
            revokedReason: 'user-deactivated',
          },
          transactionContext,
        );
      },
    );

    const updatedUser = await this.requireUser(user.id);

    await this.userManagementEventPublisher.publish({
      type: 'user.deactivated',
      userId: updatedUser.id,
      email: updatedUser.email,
      occurredAt: new Date(),
      context,
    });

    return this.toManagedUser(updatedUser);
  }

  async softDeleteUser(
    userId: string,
    context: ActorRequestContext,
  ): Promise<void> {
    const user = await this.requireUser(userId);

    const revokedAt = new Date();

    await this.applicationTransactionManager.runInTransaction(
      async (transactionContext) => {
        await this.userRepository.updateAccessState(
          user.id,
          {
            status: UserStatus.Inactive,
            tokenVersion: user.tokenVersion + 1,
          },
          transactionContext,
        );
        await this.userRepository.softDelete(user.id, transactionContext);
        await this.refreshTokenRepository.revokeActiveByUserId(
          {
            userId: user.id,
            revokedAt,
            revokedIp: context.ip,
            revokedUserAgent: context.userAgent,
            revokedReason: 'user-soft-deleted',
          },
          transactionContext,
        );
      },
    );

    await this.userManagementEventPublisher.publish({
      type: 'user.soft_deleted',
      userId: user.id,
      email: user.email,
      occurredAt: new Date(),
      context,
    });
  }

  private async requireUser(userId: string): Promise<UserRepositoryRecord> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User was not found.');
    }

    return user;
  }

  private toManagedUser(user: UserRepositoryRecord): ManagedUser {
    return {
      id: user.id,
      email: user.email,
      status: user.status,
      tokenVersion: user.tokenVersion,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
