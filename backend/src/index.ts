/* eslint-disable no-console */
import { createServer } from 'node:http';

import mongoose from 'mongoose';
import cors from 'cors';
import express, { json, urlencoded } from 'express';
import session from 'express-session';
import { RedisStore } from 'connect-redis';
import { createClient } from 'redis';
import { Server, type Socket } from 'socket.io';

import config from './config';
import userController from './controllers/user';
import { errorHandler, notFoundErrorHandler } from './middlewares/errors';
import authenticate from './middlewares/authenticate';
import roomSocket from './sockets/room';
import { roomStore } from './room-store';
import { User } from './models/user';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.CORS_ORIGIN,
    credentials: true
  }
});

app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true
  })
);
app.use(json());
app.use(urlencoded({ extended: true }));

const redisClient = createClient({ url: config.REDIS_URL! });
redisClient.on('error', (error) => console.error('Redis Client Error', error));

const sessionMiddleware = session({
  store: new RedisStore({ client: redisClient }),
  secret: config.SESSION_SECRET!,
  name: config.SESSION_COOKIE_NAME,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env['NODE_ENV'] === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
});

app.use(sessionMiddleware);

mongoose.set('toJSON', {
  virtuals: true,
  transform: (_, converted: Record<string, unknown>) => {
    delete converted['_id'];
    delete converted['__v'];
    delete converted['createdAt'];
    delete converted['updatedAt'];
    delete converted['password'];
    return converted;
  }
});

app.post('/api/users', userController.register);
app.post('/api/users/authenticate', userController.login);
app.post('/api/users/logout', userController.logout);
app.get('/api/users/me', authenticate, userController.get);

app.use(notFoundErrorHandler);
app.use(errorHandler);

io.engine.use(sessionMiddleware);
io.use(async (socket: Socket, next) => {
  const userId = socket.request.session.userId;
  if (!userId) {
    return next(new Error('User not authenticated'));
  }

  const user = await User.findById(userId);
  if (!user) {
    return next(new Error('User not found'));
  }

  socket.user = user;
  next();
}).on('connection', (socket) => {
  socket.emit('lobby:room-list', roomStore.listPublic());

  socket.on('room:create', roomSocket.create({ socket }));
  socket.on('room:join', roomSocket.join({ io, socket }));
});

void (async () => {
  try {
    await redisClient.connect();
    console.log('Connected to Redis');

    await mongoose.connect(config.MONGO_URL!);
    console.log('Connected to MongoDB');

    server.listen(config.PORT, () => {
      console.log(`Server listening on port ${config.PORT}`);
    });
  } catch (error) {
    console.error('Unexpected error during server bootstrap:', error);
    process.exit(1);
  }
})();
