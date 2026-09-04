import { inject, Injectable } from '@angular/core';

import { User } from '../auth/auth-service';
import { SocketService } from '../socket-service';

export type Mark = 'X' | 'O';

export type Player = User & {
  mark: Mark;
};

export type Board = (Mark | null)[];

export type Round = {
  number: number;
  board: Board;
  currentPlayerId: string;
  status: 'playing' | 'finished';
  winnerId: string | null;
  draw: boolean;
  turnExpiresAt: number | null;
};

export type Match = {
  id: string;
  players: Player[];
  round: Round;
  rematchRequests: string[];
  rematchExpiresAt: number | null;
};

@Injectable({ providedIn: 'root' })
export class MatchService {
  private readonly socketService = inject(SocketService);

  public search(): void {
    this.socketService.emit('match:search');
  }

  public cancel(): void {
    this.socketService.emit('match:cancel');
  }
}
