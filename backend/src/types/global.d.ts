/* eslint-disable @typescript-eslint/consistent-type-definitions */
import 'express-session';

import type { User } from '../user/user-model';

declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}

declare module 'socket.io' {
  interface Socket {
    user: User;
  }
}

declare module 'http' {
  interface IncomingMessage {
    session: SessionData;
  }
}
