import { User } from '../models/user';
import config from '../config';
import { ConflictHttpError, UnauthorizedHttpError } from '../utilities/http-errors';

import type { NextFunction, Request, Response } from 'express';

const register = async (request: Request, response: Response) => {
  try {
    const { username, password } = request.body;
    const newUser = await User.create({ username, password });
    request.session.userId = newUser.id;
    response.status(201).json(newUser);
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictHttpError();
    }
    throw error;
  }
};

const login = async (request: Request, response: Response) => {
  const { username, password } = request.body;
  const user = await User.findOne({ username }).select('+password');
  if (!user || !(await user.verifyPassword(password))) {
    throw new UnauthorizedHttpError();
  }
  request.session.userId = user.id;
  response.status(200).json(user);
};

const logout = (request: Request, response: Response, next: NextFunction) => {
  request.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    response.clearCookie(config.SESSION_COOKIE_NAME);
    response.status(200).end();
  });
};

const getUser = async (request: Request, response: Response) => {
  const user = await User.findById(request.session.userId);
  if (!user) {
    throw new UnauthorizedHttpError();
  }
  response.status(200).json(user);
};

export default {
  register,
  login,
  logout,
  get: getUser
} as const;
