import redisClient from './redis-client';

export type Player = {
  id: string;
  username: string;
};

export type Match = {
  id: string;
  players: Player[];
};

const createMatch = async (playerA: Player, playerB: Player): Promise<Match> => {
  const id = crypto.randomUUID();
  const newMatch: Match = { id, players: [playerA, playerB] };
  await redisClient.set(`match:${id}`, JSON.stringify(newMatch));
  await redisClient.set(`user_match:${playerA.id}`, id);
  await redisClient.set(`user_match:${playerB.id}`, id);

  return newMatch;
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
