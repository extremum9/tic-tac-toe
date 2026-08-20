import { Socket } from 'socket.io';

import { roomStore } from '../room-store';

const createRoom = (socket: Socket) => {
  return async (
    { name, isPrivate }: { name: string; isPrivate: boolean },
    callback: (response: { roomId: string }) => void
  ) => {
    const host = socket.data.user;
    const room = roomStore.create({ name, isPrivate, host });
    await socket.join(room.id);
    room.players.push(host.id);
    if (!isPrivate) {
      socket.broadcast.emit('lobby:room-added', room);
    }
    callback({ roomId: room.id });
  };
};

export default {
  create: createRoom
};
