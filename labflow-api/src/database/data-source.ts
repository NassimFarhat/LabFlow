import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
config();
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5433),
  username: process.env.DB_USERNAME ?? 'labflow_user',
  password: process.env.DB_PASSWORD ?? 'labflow_password',
  database: process.env.DB_DATABASE ?? 'labflow_db',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
