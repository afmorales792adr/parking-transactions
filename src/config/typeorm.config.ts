import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';
config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5438', 10),
  username: process.env.DB_USERNAME || 'parking_admin',
  password: process.env.DB_PASSWORD || 'D3v310p3r',
  database: process.env.DB_NAME || 'parking_transactions',
  entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, '../migrations/*{.ts,.js}')],
  synchronize: false,
  ssl: true,
  logging: process.env.NODE_ENV === 'development',
});
