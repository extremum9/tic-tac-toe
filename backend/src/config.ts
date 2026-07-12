export default {
  PORT: parseInt(process.env['PORT'] || '3000'),
  CORS_ORIGIN: process.env['CORS_ORIGIN'] || 'http://localhost:4200',
  SESSION_SECRET: process.env['SESSION_SECRET'],
  SESSION_COOKIE_NAME: 'session_id',
  MONGO_URL: process.env['MONGO_URL'],
  REDIS_URL: process.env['REDIS_URL']
} as const;
