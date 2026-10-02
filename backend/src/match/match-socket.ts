import { matchmakingQueue } from './matchmaking-queue';
import matchStore from './match-store';
import {
  clearTimer,
  getRematchExpiration,
  getTurnExpiration,
  startRematchTimer,
  startTurnTimer
} from './timers';
import { checkWinner } from './game';

import type { Server, Socket } from 'socket.io';
import type { User } from '../user/user-model';

const searchMatch = ({ io, socket, user }: { io: Server; socket: Socket; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (match) {
      return void socket.emit('match:active', { id: match.id });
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

const move = ({ io, user }: { io: Server; user: User }) => {
  return async (cellIndex: number) => {
    const match = await matchStore.getByUserId(user.id);
    if (
      !match ||
      match.round.board[cellIndex] !== null ||
      match.round.status !== 'playing' ||
      match.round.currentPlayerId !== user.id
    ) {
      return;
    }

    const { id: matchId, players, round } = match;
    const currentPlayer = players.find((player) => player.id === user.id)!;
    round.board[cellIndex] = currentPlayer.mark;

    const winnerMark = checkWinner(round.board);
    const draw = !round.board.includes(null);
    if (winnerMark || draw) {
      round.status = 'finished';
      round.turnExpiresAt = null;
      match.rematchExpiresAt = getRematchExpiration();
      if (draw) {
        round.draw = true;
      } else {
        currentPlayer.score += 1;
        round.winnerId = user.id;
      }
      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
      startRematchTimer({ io, match });
    } else {
      const opponent = players.find((player) => player.id !== user.id)!;
      round.currentPlayerId = opponent.id;
      round.turnExpiresAt = getTurnExpiration();
      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
      startTurnTimer({ io, match });
    }
  };
};

const rematch = ({ io, user }: { io: Server; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (!match || match.round.status !== 'finished') {
      return;
    }

    const { id: matchId, rematchRequests } = match;
    if (!rematchRequests.includes(user.id)) {
      rematchRequests.push(user.id);
      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
    }

    if (rematchRequests.length === 2) {
      clearTimer(matchId);
      const updatedMatch = await matchStore.resetForRematch(match);
      io.to(matchId).emit('match:updated', updatedMatch);
      startTurnTimer({ io, match: updatedMatch });
    }
  };
};

const rejoinMatch = ({ socket, user }: { socket: Socket; user: User }) => {
  return async (matchId: string) => {
    const match = await matchStore.getByUserId(user.id);
    if (!match || match.id !== matchId) {
      return void socket.emit('match:not_found');
    }
    await socket.join(match.id);
    socket.emit('match:updated', match);
  };
};

const cancelMatch = ({ user }: { user: User }) => {
  return async () => {
    matchmakingQueue.remove(user.id);
  };
};

const leaveMatch = ({ io, socket, user }: { io: Server; socket: Socket; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (match && match.round.status === 'finished') {
      const matchId = match.id;
      clearTimer(matchId);
      socket.to(matchId).emit('match:opponent_left', { username: user.username });
      io.socketsLeave(matchId);
      await matchStore.delete(match);
    }
  };
};

const abortMatch = ({ io, socket, user }: { io: Server; socket: Socket; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (match && match.round.status === 'playing') {
      const matchId = match.id;
      clearTimer(matchId);
      socket.to(matchId).emit('match:opponent_aborted', { username: user.username });
      io.socketsLeave(matchId);
      await matchStore.delete(match);
    }
  };
};

const checkActiveMatch = ({ socket, user }: { socket: Socket; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (match) {
      socket.emit('match:active', { id: match.id });
    }
  };
};

const sendMessage = ({ io, user }: { io: Server; user: User }) => {
  return async (text: string) => {
    let trimmedText: string;
    if (!text || !(trimmedText = text.trim())) {
      return;
    }

    const match = await matchStore.getByUserId(user.id);
    if (!match) {
      return;
    }

    const message = {
      senderId: user.id,
      text: trimmedText,
      timestamp: Date.now()
    };

    match.messages.push(message);
    await matchStore.update(match);

    io.to(match.id).emit('match:updated', match);
  };
};

export default {
  search: searchMatch,
  move,
  rematch,
  rejoin: rejoinMatch,
  cancel: cancelMatch,
  leave: leaveMatch,
  abort: abortMatch,
  checkActive: checkActiveMatch,
  sendMessage
};
