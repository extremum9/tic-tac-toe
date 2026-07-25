import { Credentials, User } from './auth/auth-service';

export const createMockCredentials = (credentials: Partial<Credentials> = {}): Credentials => ({
  username: 'foo',
  password: '12345678',
  ...credentials
});

export const createMockUser = (user: Partial<User> = {}): User => ({
  id: '1',
  username: 'foo',
  ...user
});
