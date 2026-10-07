/* eslint-disable no-console */
import { createServer } from 'node:http';

import mongoose from 'mongoose';
import cors from 'cors';
import express, { json, urlencoded } from 'express';
import session from 'express-session';
import { RedisStore } from 'connect-redis';
import { Server, type Socket } from 'socket.io';

import config from './config';
import userController from './user/user-controller';
import { errorHandler, notFoundErrorHandler } from './error-middleware';
import authenticate from './user/authenticate-middleware';
import redisClient from './redis-client';
import matchSocket from './match/match-socket';
import { matchmakingQueue } from './match/matchmaking-queue';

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
  const user = socket.request.session.user;
  if (!user) {
    return next(new Error('User not authenticated'));
  }
  socket.user = user;
  next();
}).on('connection', (socket) => {
  socket.on('time:get', () => {
    socket.emit('time:sync', { timestamp: Date.now() });
  });

  const user = socket.user;
  socket.on('match:search', matchSocket.search({ io, socket, user }));
  socket.on('match:move', matchSocket.move({ io, user }));
  socket.on('match:rematch', matchSocket.rematch({ io, user }));
  socket.on('match:rejoin', matchSocket.rejoin({ socket, user }));
  socket.on('match:cancel', matchSocket.cancel({ user }));
  socket.on('match:leave', matchSocket.leave({ io, socket, user }));
  socket.on('match:abort', matchSocket.abort({ io, socket, user }));
  socket.on('match:check_active', matchSocket.checkActive({ socket, user }));
  socket.on('match:send_message', matchSocket.sendMessage({ io, user }));
  socket.on('disconnect', async () => {
    matchmakingQueue.remove(user.id);
    const activeSockets = await io.in(`user:${user.id}`).fetchSockets();
    if (!activeSockets.length) {
      await matchSocket.leave({ io, socket, user })();
    }
  });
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
