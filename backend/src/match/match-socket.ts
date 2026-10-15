import userController from '../user/user-controller';

import { matchmakingQueue } from './matchmaking-queue';
import matchStore from './match-store';
import {
  clearTimer,
  getRematchExpirationTimestamp,
  getTurnExpirationTimestamp,
  startRematchTimer,
  startTurnTimer
} from './timers';
import { checkWinner } from './utilities';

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
      const userOne = matchmakingQueue.dequeue()!;
      const userTwo = matchmakingQueue.dequeue()!;
      const newMatch = await matchStore.create(userOne, userTwo);
      io.in([userOne.socketId, userTwo.socketId]).socketsJoin(newMatch.id);
      io.to(newMatch.id).emit('match:found', newMatch);
      startTurnTimer({ io, matchId: newMatch.id });
    }
  };
};

const move = ({ io, user }: { io: Server; user: User }) => {
  return async (cellIndex: number) => {
    const match = await matchStore.getByUserId(user.id);
    if (
      !match ||
      match.board[cellIndex] !== null ||
      match.status !== 'playing' ||
      match.currentPlayerId !== user.id
    ) {
      return;
    }

    const { id: matchId, players, board } = match;
    const currentPlayer = players.find((player) => player.id === user.id)!;
    board[cellIndex] = currentPlayer.mark;

    const winnerMark = checkWinner(board);
    const draw = !board.includes(null);
    if (winnerMark || draw) {
      match.status = 'finished';
      match.timerExpiresAt = getRematchExpirationTimestamp();

      const opponentId = players.find((player) => player.id !== currentPlayer.id)!.id;
      if (draw) {
        match.draw = true;
        await userController.recordDraw(currentPlayer.id, opponentId);
      } else {
        currentPlayer.score += 1;
        match.winnerId = currentPlayer.id;
        await userController.recordWinLoss(currentPlayer.id, opponentId);
      }

      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
      startRematchTimer({ io, matchId });
    } else {
      const opponent = players.find((player) => player.id !== user.id)!;
      match.currentPlayerId = opponent.id;
      match.timerExpiresAt = getTurnExpirationTimestamp();

      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
      startTurnTimer({ io, matchId });
    }
  };
};

const rematch = ({ io, user }: { io: Server; user: User }) => {
  return async () => {
    const match = await matchStore.getByUserId(user.id);
    if (!match || match.status !== 'finished') {
      return;
    }

    const { id: matchId, rematchRequests } = match;
    if (!rematchRequests.includes(user.id)) {
      rematchRequests.push(user.id);
      await matchStore.update(match);
      io.to(matchId).emit('match:updated', match);
    }

    if (rematchRequests.length === 2) {
      const updatedMatch = await matchStore.resetForRematch(match);
      io.to(matchId).emit('match:updated', updatedMatch);
      startTurnTimer({ io, matchId });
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
    if (match && match.status === 'finished') {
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
    if (match && match.status === 'playing') {
      const { id: matchId, players } = match;
      clearTimer(matchId);
      socket.to(matchId).emit('match:opponent_aborted', { username: user.username });
      io.socketsLeave(matchId);
      await matchStore.delete(match);

      const opponentId = players.find((player) => player.id !== user.id)!.id;
      await userController.recordWinLoss(opponentId, user.id);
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
    const match = await matchStore.getByUserId(user.id);
    if (!match) {
      return;
    }

    let trimmedText: string;
    if (!text || !(trimmedText = text.trim())) {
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
