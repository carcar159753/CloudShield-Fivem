import mysql from 'mysql2/promise';
import { env } from './env.js';

let pool;

export async function getDbPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.db.host,
      user: env.db.user,
      password: env.db.password,
      database: env.db.name,
      port: env.db.port,
      waitForConnections: true,
      connectionLimit: 10
    });
  }
  return pool;
}
