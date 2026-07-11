import { User } from '../models/user';

import type { Request, Response } from 'express';

const register = async (request: Request, response: Response) => {
  const { username, password } = request.body;
  const exists = await User.exists({ username });
  if (exists) {
    return response.status(409).json({ error: 'Conflict', url: request.originalUrl });
  }

  const newUser = await User.create({ username, password });
  request.session.userId = newUser.id;

  return response.status(201).json(newUser);
};

const login = async (request: Request, response: Response) => {
  const { username, password } = request.body;
  const user = await User.findOne({ username }).select('+password');
  if (!user || !(await user.verifyPassword(password))) {
    return response.status(401).json({ error: 'Unauthorized', url: request.originalUrl });
  }
  request.session.userId = user.id;

  return response.status(200).json(user);
};

export default {
  register,
  login
} as const;
