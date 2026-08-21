import Joi from 'joi';
import { Server, Socket } from 'socket.io';

import { type Room, roomStore } from '../room-store';

import type { SocketResponse } from '../types/socket-response';

type CreateRoomPayload = {
  name: string;
  isPrivate: boolean;
};

type JoinRoomPayload = {
  roomId: string;
};

const createRoomSchema = Joi.object<CreateRoomPayload>({
  name: Joi.string().trim().min(3).required(),
  isPrivate: Joi.boolean().required()
});

const joinRoomSchema = Joi.object<JoinRoomPayload>({ roomId: Joi.string().required() });

const createRoom = ({ socket }: { socket: Socket }) => {
  return async (
    payload: CreateRoomPayload,
    callback: (response: SocketResponse<{ roomId: string }>) => void
  ) => {
    const { error, value } = createRoomSchema.validate(payload);
    if (error) {
      return callback({ status: 'error', error });
    }

    const { name, isPrivate } = value;
    const host = socket.user;
    const room = roomStore.create({ name, isPrivate, host });
    await socket.join(room.id);

    if (!isPrivate) {
      socket.broadcast.emit('lobby:room-added', room);
    }

    callback({ status: 'success', data: { roomId: room.id } });
  };
};

const joinRoom = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async (
    payload: JoinRoomPayload,
    callback: (response: SocketResponse<{ room: Room }>) => void
  ) => {
    const { error, value } = joinRoomSchema.validate(payload);
    if (error) {
      return callback({ status: 'error', error });
    }

    const { roomId } = value;
    const room = roomStore.get(roomId);
    if (!room) {
      return callback({ status: 'error', error: 'Room not found' });
    }

    const userId = socket.user.id;
    if (room.players.includes(userId)) {
      await socket.join(roomId);
      return callback({ status: 'success', data: { room } });
    }

    if (room.players.length >= 2) {
      return callback({ status: 'error', error: 'Room is full' });
    }

    room.players.push(userId);
    await socket.join(roomId);

    if (room.players.length === 2) {
      room.status = 'playing';
      io.emit('lobby:room-removed', roomId);
      io.to(roomId).emit('room:game-start', room);
    }

    callback({ status: 'success', data: { room } });
  };
};

export default {
  create: createRoom,
  join: joinRoom
};
