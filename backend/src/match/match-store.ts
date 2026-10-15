import redisClient from '../redis-client';

import { getTurnExpirationTimestamp } from './timers';

import type { User } from '../user/user-model';

export type Mark = 'X' | 'O';

export type Board = (Mark | null)[];

export type Player = User & {
  mark: Mark;
  score: number;
};

export type Message = {
  senderId: string;
  text: string;
  timestamp: number;
};

export type Match = {
  id: string;
  players: Player[];
  board: Board;
  currentPlayerId: string;
  status: 'playing' | 'finished';
  winnerId: string | null;
  draw: boolean;
  timerExpiresAt: number;
  rematchRequests: string[];
  messages: Message[];
};

const BOARD_SIZE = 9;

const createMatch = async (userA: User, userB: User): Promise<Match> => {
  const id = crypto.randomUUID();
  const playerATurn = Math.random() >= 0.5;
  const playerOne: Player = { ...userA, mark: playerATurn ? 'X' : 'O', score: 0 };
  const playerTwo: Player = { ...userB, mark: playerATurn ? 'O' : 'X', score: 0 };
  const match: Match = {
    id,
    players: [playerOne, playerTwo],
    board: Array(BOARD_SIZE).fill(null),
    currentPlayerId: playerATurn ? playerOne.id : playerTwo.id,
    winnerId: null,
    status: 'playing',
    draw: false,
    timerExpiresAt: getTurnExpirationTimestamp(),
    rematchRequests: [],
    messages: []
  };

  await redisClient.set(`match:${id}`, JSON.stringify(match));
  await redisClient.set(`user_match:${playerOne.id}`, id);
  await redisClient.set(`user_match:${playerTwo.id}`, id);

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

const resetForRematch = async (match: Match): Promise<Match> => {
  const players = match.players.map((player) => ({
    ...player,
    mark: player.mark === 'X' ? 'O' : 'X'
  })) as Player[];
  const currentPlayerId = players.find((player) => player.mark === 'X')!.id;
  const updatedMatch: Match = {
    ...match,
    players,
    board: Array(BOARD_SIZE).fill(null),
    currentPlayerId,
    winnerId: null,
    status: 'playing',
    draw: false,
    timerExpiresAt: getTurnExpirationTimestamp(),
    rematchRequests: []
  };

  await updateMatch(updatedMatch);

  return updatedMatch;
};

const deleteMatch = async (match: Match): Promise<void> => {
  await redisClient.del(`match:${match.id}`);
  await redisClient.del(`user_match:${match.players[0]?.id}`);
  await redisClient.del(`user_match:${match.players[1]?.id}`);
};

const deleteUser = async (userId: string): Promise<void> => {
  await redisClient.del(`user_match:${userId}`);
};

export default {
  create: createMatch,
  get: getMatch,
  getByUserId: getMatchByUserId,
  update: updateMatch,
  resetForRematch,
  delete: deleteMatch,
  deleteUser
};
