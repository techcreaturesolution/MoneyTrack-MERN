import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const KNOWN_PLACEHOLDER_SECRETS = new Set([
  '',
  'change-this-to-a-long-random-secret',
  'moneytrack-dev-jwt-secret-change-in-prod',
]);

const NODE_ENV = process.env.NODE_ENV || 'development';
const rawJwtSecret = (process.env.JWT_SECRET || '').trim();
if (NODE_ENV === 'production') {
  if (KNOWN_PLACEHOLDER_SECRETS.has(rawJwtSecret) || rawJwtSecret.length < 32) {
    throw new Error(
      'Invalid JWT_SECRET in production: set a unique random secret of at least 32 characters.'
    );
  }
}

const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const ENABLE_DEV_AUTH =
  NODE_ENV === 'production' || Boolean(GOOGLE_CLIENT_ID)
    ? false
    : process.env.ENABLE_DEV_AUTH !== undefined
      ? process.env.ENABLE_DEV_AUTH === 'true'
      : true;

const rawCorsOrigins = (process.env.CORS_ORIGINS || process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const CLIENT_URL =
  (process.env.CLIENT_URL || '').trim().replace(/\/+$/, '') ||
  rawCorsOrigins[0] ||
  'http://localhost:5173';

const CORS_ORIGINS = Array.from(new Set([...rawCorsOrigins, ...(process.env.CLIENT_URL ? [CLIENT_URL] : [])]));

export const env = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moneytrack_mern',
  JWT_SECRET: rawJwtSecret || 'moneytrack-dev-jwt-secret-change-in-prod',
  CLIENT_URL,
  CORS_ORIGINS,
  GOOGLE_CLIENT_ID,
  ENABLE_DEV_AUTH,
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'MoneySaving4U <no-reply@moneysaving4u.com>',
};
