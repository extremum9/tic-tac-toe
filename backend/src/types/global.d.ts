/* eslint-disable @typescript-eslint/consistent-type-definitions */
import 'express-session';

declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}

declare module 'socket.io' {
  interface Socket {
    user: { id: string; username: string };
  }
}

declare module 'http' {
  interface IncomingMessage {
    session: SessionData;
  }
}
