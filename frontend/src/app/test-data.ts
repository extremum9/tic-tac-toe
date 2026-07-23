import { Credentials, User } from './auth/auth-service';

export const createFakeCredentials = (credentials: Partial<Credentials> = {}): Credentials => ({
  username: 'foo',
  password: '12345678',
  ...credentials
});

export const createFakeUser = (user: Partial<User> = {}): User => ({
  id: '1',
  username: 'foo',
  ...user
});
