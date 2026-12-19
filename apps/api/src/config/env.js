const path = require('path');
require('dotenv').config({
  path: [
    path.resolve(__dirname, '../../.env'),
    ...(process.env.NODE_ENV === 'production' ? [] : [path.resolve(__dirname, '../../.env.example')]),
  ],
  quiet: true,
});

const toBoolean = (value, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  return value === 'true';
};

const toNumber = (value, defaultValue) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
};

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: toNumber(process.env.PORT, 3000),
  TRUST_PROXY_HOPS: Math.max(0, toNumber(process.env.TRUST_PROXY_HOPS, 0)),

  DATABASE_URL: process.env.DATABASE_URL,
  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: toNumber(process.env.DB_PORT, 5432),
  DB_NAME: process.env.DB_NAME || 'app_portfolio',
  DB_USER: process.env.DB_USER || 'app_portfolio',
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_LOGGING: toBoolean(process.env.DB_LOGGING),
  DB_TIMEZONE: process.env.DB_TIMEZONE || 'Asia/Shanghai',

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_ISSUER: process.env.JWT_ISSUER || 'app-portfolio',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || 'app-portfolio-api',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  ENABLE_DEV_AUTH: toBoolean(process.env.ENABLE_DEV_AUTH),
  ENABLE_PUBLIC_DEMO: toBoolean(process.env.ENABLE_PUBLIC_DEMO),
  DEV_AUTH_SECRET: process.env.DEV_AUTH_SECRET,

  FILE_STORAGE_ENABLED: toBoolean(process.env.FILE_STORAGE_ENABLED),
  OSS_REGION: process.env.OSS_REGION,
  OSS_ENDPOINT: process.env.OSS_ENDPOINT || '',
  OSS_ACCESS_KEY_ID: process.env.OSS_ACCESS_KEY_ID,
  OSS_ACCESS_KEY_SECRET: process.env.OSS_ACCESS_KEY_SECRET,
  OSS_STS_TOKEN: process.env.OSS_STS_TOKEN || '',
  OSS_BUCKET: process.env.OSS_BUCKET,

  ENROLLMENT_DATA_KEY: process.env.ENROLLMENT_DATA_KEY,
  SNAP_AI_URL: process.env.SNAP_AI_URL || '',
  SNAP_AI_KEY: process.env.SNAP_AI_KEY || '',
  SNAP_AI_MODEL: process.env.SNAP_AI_MODEL || '',
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY?.trim() || '',
  AI_QUOTE_DEEPSEEK_API_KEY: process.env.AI_QUOTE_DEEPSEEK_API_KEY?.trim() || '',
  DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-flash',
  AMAP_REST_KEY: process.env.AMAP_REST_KEY || '',

  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

if (!process.env.TZ) process.env.TZ = env.DB_TIMEZONE;

env.validate = () => {
  const errors = [];

  if (!env.DATABASE_URL && !env.DB_PASSWORD) {
    errors.push('DATABASE_URL or DB_PASSWORD is required');
  }
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET must contain at least 32 characters');
  }
  if (env.NODE_ENV === 'production' && env.ENABLE_DEV_AUTH) {
    errors.push('ENABLE_DEV_AUTH must be false in production');
  }
  if (env.ENABLE_DEV_AUTH && (!env.DEV_AUTH_SECRET || env.DEV_AUTH_SECRET.length < 16)) {
    errors.push('DEV_AUTH_SECRET must contain at least 16 characters when development auth is enabled');
  }
  if (env.NODE_ENV === 'production' && env.CORS_ORIGINS.includes('*')) {
    errors.push('CORS_ORIGINS cannot contain * in production');
  }
  if (env.NODE_ENV === 'production' && (!env.ENROLLMENT_DATA_KEY || env.ENROLLMENT_DATA_KEY.length < 32)) {
    errors.push('ENROLLMENT_DATA_KEY must contain at least 32 characters in production');
  }
  if (env.FILE_STORAGE_ENABLED) {
    for (const key of ['OSS_REGION', 'OSS_ACCESS_KEY_ID', 'OSS_ACCESS_KEY_SECRET', 'OSS_BUCKET']) {
      if (!env[key]) errors.push(`${key} is required when file storage is enabled`);
    }
    if (env.OSS_ENDPOINT && !/^https:\/\//.test(env.OSS_ENDPOINT)) errors.push('OSS_ENDPOINT must use HTTPS');
  }

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n- ${errors.join('\n- ')}`);
  }
};

module.exports = env;
