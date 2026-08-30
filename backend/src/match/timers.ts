import matchStore, { type Match } from './match-store';

import type { Server } from 'socket.io';

const TURN_DURATION_MS = 30_000;
const REMATCH_DURATION_MS = 10_000;

export const getTurnExpiration = () => Date.now() + TURN_DURATION_MS;
export const getRematchExpiration = () => Date.now() + REMATCH_DURATION_MS;

let rematchTimer: NodeJS.Timeout | null = null;
let turnTimer: NodeJS.Timeout | null = null;

export const startRematchTimer = ({ io, match }: { io: Server; match: Match }) => {
  if (rematchTimer) {
    clearTimeout(rematchTimer);
  }
  rematchTimer = setTimeout(async () => {
    io.to(match.id).emit('match:closed');
    io.socketsLeave(match.id);
    await matchStore.delete(match);
  }, REMATCH_DURATION_MS);
};

export const clearRematchTimer = () => {
  if (rematchTimer) {
    clearTimeout(rematchTimer);
    rematchTimer = null;
  }
};

export const startTurnTimer = ({ io, match }: { io: Server; match: Match }) => {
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

export const clearTurnTimer = () => {
  if (turnTimer) {
    clearTimeout(turnTimer);
    turnTimer = null;
  }
};
