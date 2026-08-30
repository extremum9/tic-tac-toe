import { matchmakingQueue } from './matchmaking-queue';
import matchStore from './match-store';
import {
  clearRematchTimer,
  clearTurnTimer,
  getRematchExpiration,
  getTurnExpiration,
  startRematchTimer,
  startTurnTimer
} from './timers';
import { checkWinner } from './game';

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
      startTurnTimer({ io, match: newMatch });
    }
  };
};

const move = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async (cellIndex: number) => {
    const user = socket.user;
    const match = await matchStore.getByUserId(user.id);
    if (
      !match ||
      !match.round.board[cellIndex] ||
      match.round.status !== 'playing' ||
      match.round.currentPlayerId !== user.id
    ) {
      return;
    }

    const currentPlayer = match.players.find((player) => player.id === user.id)!;
    match.round.board[cellIndex] = currentPlayer.mark;

    const winnerMark = checkWinner(match.round.board);
    const draw = !match.round.board.includes(null);
    if (winnerMark || draw) {
      match.round.status = 'finished';
      match.round.turnExpiresAt = null;
      match.rematchExpiresAt = getRematchExpiration();
      if (draw) {
        match.round.draw = true;
      } else {
        match.round.winnerId = user.id;
      }
      await matchStore.update(match);
      io.to(match.id).emit('match:game_over', match);
      startRematchTimer({ io, match });
    } else {
      const opponent = match.players.find((player) => player.id !== user.id)!;
      match.round.currentPlayerId = opponent.id;
      match.round.turnExpiresAt = getTurnExpiration();
      await matchStore.update(match);
      io.to(match.id).emit('match:updated', match);
      startTurnTimer({ io, match });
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
    const user = socket.user;
    const match = await matchStore.getByUserId(user.id);
    if (match && match.round.status === 'finished') {
      clearRematchTimer();
      socket.to(match.id).emit('match:closed', { leftBy: user.username });
      io.socketsLeave(match.id);
      await matchStore.delete(match);
    }
  };
};

const abortMatch = ({ io, socket }: { io: Server; socket: Socket }) => {
  return async () => {
    const user = socket.user;
    const match = await matchStore.getByUserId(user.id);
    if (match && match.round.status === 'playing') {
      clearTurnTimer();
      socket.to(match.id).emit('match:aborted', { abortedBy: user.username });
      io.socketsLeave(match.id);
      await matchStore.delete(match);
    }
  };
};

export default {
  search: searchMatch,
  move,
  cancel: cancelMatch,
  leave: leaveMatch,
  abort: abortMatch
};
