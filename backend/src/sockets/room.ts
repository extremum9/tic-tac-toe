import Joi from 'joi';
import { Socket } from 'socket.io';

import { roomStore } from '../room-store';

import type { SocketResponse } from '../types/socket-response';

type CreateRoomPayload = {
  name: string;
  isPrivate: boolean;
};

const createRoomSchema = Joi.object<CreateRoomPayload>({
  name: Joi.string().trim().min(3).required(),
  isPrivate: Joi.boolean().required()
});

const createRoom = (socket: Socket) => {
  return async (
    payload: CreateRoomPayload,
    callback: (response: SocketResponse<{ roomId: string }>) => void
  ) => {
    const { error, value } = createRoomSchema.validate(payload);
    if (error) {
      return callback({
        status: 'error',
        error
      });
    }
    const { name, isPrivate } = value;
    const host = socket.data.user;
    const room = roomStore.create({ name, isPrivate, host });
    await socket.join(room.id);
    room.players.push(host.id);
    if (!isPrivate) {
      socket.broadcast.emit('lobby:room-added', room);
    }
    callback({ status: 'success', data: { roomId: room.id } });
  };
};

export default {
  create: createRoom
};
