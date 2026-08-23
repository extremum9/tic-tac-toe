import { matchmakingQueue } from '../matchmaking-queue';
import matchStore from '../match-store';

import type { Server, Socket } from 'socket.io';

const searchMatch = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async () => {
    const user = socket.user;
    const match = await matchStore.getByUserId(user.id);
    if (match) {
      return void socket.emit('match:error', {
        code: 'ALREADY_IN_MATCH',
        error: 'You have an active match.'
      });
    }

    matchmakingQueue.enqueue({ ...user, socketId: socket.id });

    if (matchmakingQueue.size() >= 2) {
      const userA = matchmakingQueue.dequeue()!;
      const userB = matchmakingQueue.dequeue()!;
      const newMatch = await matchStore.create(userA, userB);
      io.in([userA.socketId, userB.socketId]).socketsJoin(newMatch.id);
      io.to(newMatch.id).emit('match:found', newMatch);
    }
  };
};

const cancelMatch = ({ socket }: { socket: Socket }) => {
  return async () => {
    matchmakingQueue.remove(socket.user.id);
  };
};

const leaveMatch = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async () => {
    const match = await matchStore.getByUserId(socket.user.id);
    if (match) {
      io.to(match.id).emit('match:closed');
      io.socketsLeave(match.id);
      await matchStore.delete(match);
    }
  };
};

export default {
  search: searchMatch,
  cancel: cancelMatch,
  leave: leaveMatch
};
