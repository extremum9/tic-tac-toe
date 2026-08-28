import { matchmakingQueue } from '../matchmaking-queue';
import matchStore, {
  type Board,
  type Mark,
  type Match,
  REMATCH_DURATION_MS,
  TURN_DURATION_MS
} from '../match-store';

import type { Server, Socket } from 'socket.io';

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
] as const;

let rematchTimer: NodeJS.Timeout | null = null;
let turnTimer: NodeJS.Timeout | null = null;

const checkWinner = (board: Board): Mark | null => {
  for (const { 0: a, 1: b, 2: c } of WINNING_COMBINATIONS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
};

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
      match.rematchExpiresAt = Date.now() * REMATCH_DURATION_MS;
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
      match.round.turnExpiresAt = Date.now() * TURN_DURATION_MS;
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
