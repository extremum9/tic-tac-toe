import { matchmakingQueue } from '../matchmaking-queue';
import matchStore from '../match-store';

import type { Server, Socket } from 'socket.io';

const searchMatch = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async () => {
    const user = socket.user;
    matchmakingQueue.enqueue({ ...user, socketId: socket.id });

    if (matchmakingQueue.size() >= 2) {
      const playerA = matchmakingQueue.dequeue()!;
      const playerB = matchmakingQueue.dequeue()!;
      const match = await matchStore.create(playerA, playerB);
      io.in([playerA.socketId, playerB.socketId]).socketsJoin(match.id);
      io.to(match.id).emit('match:found', match);
    }
  };
};

const cancelMatch = ({ socket }: { socket: Socket }) => {
  return async () => {
    matchmakingQueue.remove(socket.user.id);
  };
};

export default {
  search: searchMatch,
  cancel: cancelMatch
};
