import { UnauthorizedHttpError } from '../utilities/http-errors';

import type { NextFunction, Request, Response } from 'express';

export default (request: Request, _response: Response, next: NextFunction) => {
  if (!request.session.userId) {
    throw new UnauthorizedHttpError();
  }
  next();
};
