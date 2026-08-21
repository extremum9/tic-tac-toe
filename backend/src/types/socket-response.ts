import Joi from 'joi';

export type SocketResponse<T> =
  | {
      status: 'success';
      data: T;
    }
  | { status: 'error'; error: string | Joi.ValidationError };
