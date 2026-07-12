import type { NextFunction, Request, Response } from 'express';

export default (request: Request, response: Response, next: NextFunction) => {
  if (!request.session.userId) {
    return response.status(401).json({ error: 'Unauthorized', url: request.originalUrl });
  }
  return next();
};
