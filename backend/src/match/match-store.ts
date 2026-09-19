import redisClient from '../redis-client';

import { getTurnExpiration } from './timers';

import type { User } from '../user/user-model';

export type Mark = 'X' | 'O';

export type Board = (Mark | null)[];

export type Message = {
  senderId: string;
  text: string;
  timestamp: number;
};

export type Player = User & {
  mark: Mark;
};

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
  rematchRequests: string[];
  rematchExpiresAt: number | null;
  messages: Message[];
};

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
    turnExpiresAt: getTurnExpiration()
  };
  const match: Match = {
    id,
    players: [playerA, playerB],
    round,
    rematchRequests: [],
    rematchExpiresAt: null,
    messages: []
  };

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

const resetForRematch = async (match: Match): Promise<Match> => {
  const playerA = match.players[0]!;
  const playerB = match.players[1]!;
  const tempMark = playerA.mark;
  playerA.mark = playerB.mark;
  playerB.mark = tempMark;

  const currentPlayer = playerA.mark === 'X' ? playerA : playerB;
  match.round = {
    number: match.round.number + 1,
    board: Array(BOARD_SIZE).fill(null),
    currentPlayerId: currentPlayer.id,
    winnerId: null,
    status: 'playing',
    draw: false,
    turnExpiresAt: getTurnExpiration()
  };
  match.rematchRequests = [];
  match.rematchExpiresAt = null;

  await updateMatch(match);

  return match;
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
  getByUserId: getMatchByUserId,
  update: updateMatch,
  resetForRematch,
  delete: deleteMatch,
  deleteUser
};
