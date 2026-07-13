import { BadRequestHttpError, HttpError, NotFoundHttpError } from '../utilities/http-errors';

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
  let statusCode = 500;
  let message = 'Internal Server Error';

  if (error instanceof HttpError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error.name === 'ValidationError') {
    const err = new BadRequestHttpError();
    statusCode = err.statusCode;
    message = err.message;
  } else {
    console.error(error.stack);
  }

  response.status(statusCode).json({ error: message, url: request.originalUrl });
};
