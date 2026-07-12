import { User } from '../models/user';
import config from '../config';

import type { NextFunction, Request, Response } from 'express';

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

const logout = (request: Request, response: Response, next: NextFunction) => {
  request.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    response.clearCookie(config.SESSION_COOKIE_NAME);

    return response.sendStatus(200);
  });
};

export default {
  register,
  login,
  logout
} as const;
