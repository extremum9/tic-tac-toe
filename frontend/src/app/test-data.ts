import { Credentials, User } from './auth/auth-service';
import { Message, Player } from './match/match-service';

export const createMockCredentials = (credentials: Partial<Credentials> = {}): Credentials => ({
  username: 'foo',
  password: '12345678',
  ...credentials
});

export const createMockUser = (user: Partial<User> = {}): User => ({
  id: '1',
  username: 'foo',
  stats: {
    wins: 0,
    losses: 0,
    draws: 0
  },
  ...user
});

export const createMockPlayer = (player: Partial<Player> = {}): Player => ({
  id: '1',
  username: 'foo',
  stats: {
    wins: 0,
    losses: 0,
    draws: 0
  },
  mark: 'X',
  score: 0,
  ...player
});

export const createMockMessage = (message: Partial<Message> = {}): Message => ({
  senderId: '1',
  text: 'Hello',
  timestamp: new Date('2026-10-14T10:00:00').getTime(),
  ...message
});
