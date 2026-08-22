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

  return newMatch;
};

export default {
  create: createMatch
};
