import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'CHANGE_ME_SUPER_SECRET',
  fivemApiKey: process.env.FIVEM_API_KEY || 'CHANGE_ME_FIVEM_KEY',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'cloudshield',
    port: Number(process.env.DB_PORT || 3306)
  }
};
