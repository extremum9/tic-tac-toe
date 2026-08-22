import { createClient } from 'redis';

import config from './config';

const redisClient = createClient({ url: config.REDIS_URL! });
redisClient.on('error', (error) => console.error('Redis Client Error', error));

export default redisClient;
