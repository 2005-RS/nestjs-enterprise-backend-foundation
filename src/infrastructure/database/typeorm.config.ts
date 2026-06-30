import { join } from 'path';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
import { MysqlConnectionOptions } from 'typeorm/driver/mysql/MysqlConnectionOptions';
import { DatabaseConfig } from '../../config/database.config';
import { DATABASE_TYPEORM_ENTITIES } from './typeorm.entities';

const migrationGlobs = [
  join(process.cwd(), 'src', 'infrastructure', 'database', 'migrations', '*.{ts,js}'),
  join(process.cwd(), 'dist', 'src', 'infrastructure', 'database', 'migrations', '*.js'),
];

function buildBaseMysqlOptions(
  database: DatabaseConfig,
): MysqlConnectionOptions {
  return {
    type: 'mysql',
    host: database.host,
    port: database.port,
    username: database.username,
    password: database.password,
    database: database.database,
    charset: 'utf8mb4',
    synchronize: false,
    logging: database.logging,
    migrationsRun: database.migrationsRun,
    migrationsTableName: database.migrationsTableName,
    migrations: migrationGlobs,
    entities: [...DATABASE_TYPEORM_ENTITIES],
    ssl: database.sslEnabled ? {} : undefined,
    extra: {
      connectionLimit: database.pool.max,
    },
  };
}

export function buildTypeOrmOptions(
  database: DatabaseConfig,
): TypeOrmModuleOptions {
  return {
    ...buildBaseMysqlOptions(database),
  };
}

export function buildTypeOrmDataSourceOptions(
  database: DatabaseConfig,
): DataSourceOptions {
  return buildBaseMysqlOptions(database);
}
