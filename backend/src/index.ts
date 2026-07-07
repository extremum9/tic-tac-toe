/* eslint-disable no-console */
import { createServer } from 'node:http';

import mongoose from 'mongoose';
import { createClient } from 'redis';

import config from './config';

const server = createServer();
const redisClient = createClient({ url: config.REDIS_URL });

redisClient.on('error', (error) => console.error('Redis Client Error', error));

const main = async () => {
  try {
    await redisClient.connect();
    console.log('Connected to Redis');

    await mongoose.connect(config.MONGO_URL);
    console.log('Connected to MongoDB');

    server.listen(config.PORT, () => {
      console.log(`Server listening on port ${config.PORT}`);
    });
  } catch (error) {
    console.error('Unexpected error during server bootstrap:', error);
    process.exit(1);
  }
};

void main();
