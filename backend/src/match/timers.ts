import userController from '../user/user-controller';

import matchStore from './match-store';

import type { Server } from 'socket.io';

const TURN_DURATION_MS = 30_000;
const REMATCH_DURATION_MS = 10_000;

const timers = new Map<string, NodeJS.Timeout>();

export const getTurnExpirationTimestamp = () => Date.now() + TURN_DURATION_MS;
export const getRematchExpirationTimestamp = () => Date.now() + REMATCH_DURATION_MS;

export const startRematchTimer = ({ io, matchId }: { io: Server; matchId: string }) => {
  clearTimer(matchId);
  const timer = setTimeout(async () => {
    io.to(matchId).emit('match:closed');
    io.socketsLeave(matchId);

    const match = (await matchStore.get(matchId))!;
    await matchStore.delete(match);
    timers.delete(matchId);
  }, REMATCH_DURATION_MS);
  timers.set(matchId, timer);
};

export const startTurnTimer = ({ io, matchId }: { io: Server; matchId: string }) => {
  clearTimer(matchId);
  const timer = setTimeout(async () => {
    const match = (await matchStore.get(matchId))!;
    match.status = 'finished';

    const opponent = match.players.find((player) => player.id !== match.currentPlayerId)!;
    opponent.score += 1;
    match.winnerId = opponent.id;
    match.timerExpiresAt = getRematchExpirationTimestamp();

    await userController.recordWinLoss(opponent.id, match.currentPlayerId);
    await matchStore.update(match);

    io.to(matchId).emit('match:updated', match);
    startRematchTimer({ io, matchId });
  }, TURN_DURATION_MS);
  timers.set(matchId, timer);
};

export const clearTimer = (matchId: string) => {
  const timer = timers.get(matchId);
  if (timer) {
    clearTimeout(timer);
    timers.delete(matchId);
  }
};
