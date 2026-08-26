import { matchmakingQueue } from '../matchmaking-queue';
import matchStore, { type Match, REMATCH_DURATION_MS, TURN_DURATION_MS } from '../match-store';

import type { Server, Socket } from 'socket.io';

let rematchTimer: NodeJS.Timeout | null = null;
let turnTimer: NodeJS.Timeout | null = null;

const startRematchTimer = ({ io, match }: { io: Server; match: Match }) => {
  if (rematchTimer) {
    clearTimeout(rematchTimer);
  }
  rematchTimer = setTimeout(async () => {
    io.to(match.id).emit('match:closed');
    io.socketsLeave(match.id);
    await matchStore.delete(match);
  }, REMATCH_DURATION_MS);
};

const clearRematchTimer = () => {
  if (rematchTimer) {
    clearTimeout(rematchTimer);
    rematchTimer = null;
  }
};

const startTurnTimer = ({ io, match }: { io: Server; match: Match }) => {
  if (turnTimer) {
    clearTimeout(turnTimer);
  }
  turnTimer = setTimeout(async () => {
    match.round.status = 'finished';
    match.round.turnExpiresAt = null;
    const opponent = match.players.find((player) => player.id !== match.round.currentPlayerId)!;
    match.round.winnerId = opponent.id;
    match.rematchExpiresAt = Date.now() + REMATCH_DURATION_MS;
    await matchStore.update(match);
    io.to(match.id).emit('match:game_over', match);
    startRematchTimer({ io, match });
  }, TURN_DURATION_MS);
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const clearTurnTimer = () => {
  if (turnTimer) {
    clearTimeout(turnTimer);
    turnTimer = null;
  }
};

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
      startTurnTimer({ io, match: newMatch });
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
      clearRematchTimer();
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
