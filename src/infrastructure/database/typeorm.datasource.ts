import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { buildDatabaseConfigFromEnv } from '../../config/database.config';
import { buildTypeOrmDataSourceOptions } from './typeorm.config';

const dataSourceOptions = buildTypeOrmDataSourceOptions(
  buildDatabaseConfigFromEnv(),
);

export default new DataSource(dataSourceOptions);

