import matchStore, { type Match } from './match-store';

import type { Server } from 'socket.io';

const TURN_DURATION_MS = 30_000;
const REMATCH_DURATION_MS = 10_000;
const LATENCY_GRACE_MS = 300;

export const getTurnExpiration = () => Date.now() + TURN_DURATION_MS + LATENCY_GRACE_MS;
export const getRematchExpiration = () => Date.now() + REMATCH_DURATION_MS + LATENCY_GRACE_MS;

const timers = new Map<string, NodeJS.Timeout>();

export const startRematchTimer = ({ io, match }: { io: Server; match: Match }) => {
  const { id: matchId, rematchExpiresAt } = match;
  clearTimer(matchId);
  const delay = rematchExpiresAt! - Date.now();
  const timer = setTimeout(async () => {
    io.to(matchId).emit('match:closed');
    io.socketsLeave(matchId);
    await matchStore.delete(match);
    timers.delete(matchId);
  }, delay);
  timers.set(matchId, timer);
};

export const startTurnTimer = ({ io, match }: { io: Server; match: Match }) => {
  const { id: matchId, players, round } = match;
  clearTimer(matchId);
  const delay = round.turnExpiresAt! - Date.now();
  const timer = setTimeout(async () => {
    round.status = 'finished';
    round.turnExpiresAt = null;
    const opponent = players.find((player) => player.id !== round.currentPlayerId)!;
    round.winnerId = opponent.id;
    match.rematchExpiresAt = getRematchExpiration();
    await matchStore.update(match);
    io.to(matchId).emit('match:updated', match);
    startRematchTimer({ io, match });
  }, delay);
  timers.set(matchId, timer);
};

export const clearTimer = (matchId: string) => {
  const timer = timers.get(matchId);
  if (timer) {
    clearTimeout(timer);
    timers.delete(matchId);
  }
};
