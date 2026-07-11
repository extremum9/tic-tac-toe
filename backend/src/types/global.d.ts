/* eslint-disable @typescript-eslint/consistent-type-definitions */
import 'express-session';

declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}
