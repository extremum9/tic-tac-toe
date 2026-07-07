export default {
  PORT: process.env['PORT'] || 3000,
  MONGO_URL: process.env['MONGO_URL'] || 'mongodb://127.0.0.1:27017/test',
  REDIS_URL: process.env['REDIS_URL'] || 'redis://127.0.0.1:6379'
};
