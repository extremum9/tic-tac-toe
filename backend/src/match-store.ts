import redisClient from './redis-client';

import type { User } from './types/user';

type Mark = 'X' | 'O';

export type Player = User & {
  mark: Mark;
};

export type Round = {
  number: number;
  board: (Mark | undefined)[];
  currentPlayerId: string;
};

export type Match = {
  id: string;
  players: Player[];
  round: Round;
};

const createMatch = async (userA: User, userB: User): Promise<Match> => {
  const id = crypto.randomUUID();
  const playerATurn = Math.random() >= 0.5;
  const playerA: Player = { ...userA, mark: playerATurn ? 'X' : 'O' };
  const playerB: Player = { ...userB, mark: playerATurn ? 'O' : 'X' };
  const round: Round = {
    number: 1,
    board: Array(9).fill(undefined),
    currentPlayerId: playerATurn ? playerA.id : playerB.id
  };
  const match: Match = { id, players: [playerA, playerB], round };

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

const deleteMatch = async (match: Match): Promise<void> => {
  await redisClient.del(`match:${match.id}`);
  await redisClient.del(`user_match:${match.players[0]?.id}`);
  await redisClient.del(`user_match:${match.players[1]?.id}`);
};

export default {
  create: createMatch,
  getByUserId: getMatchByUserId,
  delete: deleteMatch
};
