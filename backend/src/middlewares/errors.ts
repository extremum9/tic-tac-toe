import { HttpError, NotFoundHttpError } from '../utilities/http-errors';

import type { NextFunction, Request, Response } from 'express';

export const notFoundErrorHandler = () => {
  throw new NotFoundHttpError();
};

export const errorHandler = (
  error: Error,
  request: Request,
  response: Response,
  _next: NextFunction
) => {
  if (error instanceof HttpError) {
    return void response.status(error.statusCode).json({
      error: error.message,
      url: request.originalUrl
    });
  }
  console.error(error.stack);
  response.status(500).json({ error: 'Internal Server Error', url: request.originalUrl });
};
