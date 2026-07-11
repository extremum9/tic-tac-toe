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

export default {
  register
} as const;
