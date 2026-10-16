import config from '../config';
import { ConflictHttpError, UnauthorizedHttpError } from '../utilities/http-errors';

import { User } from './user-model';

import type { NextFunction, Request, Response } from 'express';

const register = async (request: Request, response: Response): Promise<void> => {
  try {
    const { username, password } = request.body;
    const newUser = await User.create({ username, password });
    request.session.user = newUser;
    response.status(201).json(newUser);
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictHttpError();
    }
    throw error;
  }
};

const login = async (request: Request, response: Response): Promise<void> => {
  const { username, password } = request.body;
  const user = await User.findOne({ username }).select('+password');
  if (!user || !(await user.verifyPassword(password))) {
    throw new UnauthorizedHttpError();
  }
  request.session.user = user;
  response.status(200).json(user);
};

const logout = (request: Request, response: Response, next: NextFunction): Promise<void> => {
  request.session.destroy((error: unknown) => {
    if (error) {
      return next(error);
    }
    response.clearCookie(config.SESSION_COOKIE_NAME);
    response.status(200).end();
  });
};

const getUser = async (request: Request, response: Response): Promise<void> => {
  const user = await User.findById(request.session.user.id);
  if (!user) {
    throw new UnauthorizedHttpError();
  }
  response.status(200).json(user);
};

const recordDraw = async (playerOneId: string, playerTwoId: string): Promise<void> => {
  await User.updateMany(
    { _id: { $in: [playerOneId, playerTwoId] } },
    { $inc: { 'stats.draws': 1 } }
  );
};

const recordWinLoss = async (winnerId: string, loserId: string): Promise<void> => {
  await Promise.all([
    User.findByIdAndUpdate(winnerId, { $inc: { 'stats.wins': 1 } }),
    User.findByIdAndUpdate(loserId, { $inc: { 'stats.losses': 1 } })
  ]);
};

export default {
  register,
  login,
  logout,
  get: getUser,
  recordDraw,
  recordWinLoss
} as const;
