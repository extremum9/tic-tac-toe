import redisClient from './redis-client';

import type { User } from './types/user';

export type Mark = 'X' | 'O';

export type Player = User & {
  mark: Mark;
};

export type Board = (Mark | null)[];

export type Round = {
  number: number;
  board: Board;
  currentPlayerId: string;
  status: 'playing' | 'finished';
  winnerId: string | null;
  draw: boolean;
  turnExpiresAt: number | null;
};

export type Match = {
  id: string;
  players: Player[];
  round: Round;
  rematchExpiresAt: number | null;
};

export const TURN_DURATION_MS = 30_000;
export const REMATCH_DURATION_MS = 10_000;

const BOARD_SIZE = 9;

const createMatch = async (userA: User, userB: User): Promise<Match> => {
  const id = crypto.randomUUID();
  const playerATurn = Math.random() >= 0.5;
  const playerA: Player = { ...userA, mark: playerATurn ? 'X' : 'O' };
  const playerB: Player = { ...userB, mark: playerATurn ? 'O' : 'X' };
  const round: Round = {
    number: 1,
    board: Array(BOARD_SIZE).fill(null),
    currentPlayerId: playerATurn ? playerA.id : playerB.id,
    winnerId: null,
    status: 'playing',
    draw: false,
    turnExpiresAt: Date.now() + TURN_DURATION_MS
  };
  const match: Match = { id, players: [playerA, playerB], round, rematchExpiresAt: null };

  await redisClient.set(`match:${id}`, JSON.stringify(match));
  await redisClient.set(`user_match:${playerA.id}`, id);
  await redisClient.set(`user_match:${playerB.id}`, id);

  return match;
};

const getMatch = async (id: string): Promise<Match | null> => {
  const match = await redisClient.get(`match:${id}`);

  return match ? JSON.parse(match) : null;
};

const getMatchByUserId = async (userId: string): Promise<Match | null> => {
  const matchId = await redisClient.get(`user_match:${userId}`);

  return matchId ? getMatch(matchId) : null;
};

const updateMatch = async (match: Match): Promise<void> => {
  await redisClient.set(`match:${match.id}`, JSON.stringify(match));
};

const deleteMatch = async (match: Match): Promise<void> => {
  await redisClient.del(`match:${match.id}`);
  await redisClient.del(`user_match:${match.players[0]?.id}`);
  await redisClient.del(`user_match:${match.players[1]?.id}`);
};

export default {
  create: createMatch,
  getByUserId: getMatchByUserId,
  update: updateMatch,
  delete: deleteMatch
};
