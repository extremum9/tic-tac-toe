export abstract class HttpError extends Error {
  public readonly statusCode: number;

  protected constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestHttpError extends HttpError {
  constructor(message = 'Bad Request') {
    super(message, 400);
  }
}

export class UnauthorizedHttpError extends HttpError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

export class NotFoundHttpError extends HttpError {
  constructor(message = 'Not Found') {
    super(message, 404);
  }
}

export class ConflictHttpError extends HttpError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}
