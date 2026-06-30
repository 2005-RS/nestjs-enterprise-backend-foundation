import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import { ApplicationTransactionManager } from '../../../common/application/transactions/application-transaction-manager';
import { StructuredLoggerService } from '../../../common/observability/services/structured-logger.service';
import { TypeOrmApplicationTransactionContext } from './typeorm-application-transaction-context.interface';

@Injectable()
export class TypeOrmApplicationTransactionManager
  extends ApplicationTransactionManager
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly structuredLogger: StructuredLoggerService,
  ) {
    super();
  }

  async runInTransaction<TResult>(
    work: (
      transactionContext: TypeOrmApplicationTransactionContext,
    ) => Promise<TResult>,
  ): Promise<TResult> {
    const transactionId = randomUUID();

    this.structuredLogger.debugWithMetadata(
      'application_transaction_started',
      {
        transactionId,
      },
      TypeOrmApplicationTransactionManager.name,
    );

    try {
      const result = await this.dataSource.transaction(
        async (entityManager) =>
          work({
            transactionId,
            entityManager,
          }),
      );

      this.structuredLogger.debugWithMetadata(
        'application_transaction_committed',
        {
          transactionId,
        },
        TypeOrmApplicationTransactionManager.name,
      );

      return result;
    } catch (error) {
      this.structuredLogger.warnWithMetadata(
        'application_transaction_rolled_back',
        {
          transactionId,
          error:
            error instanceof Error
              ? error.message
              : 'unknown_transaction_error',
        },
        TypeOrmApplicationTransactionManager.name,
      );
      throw error;
    }
  }
}
