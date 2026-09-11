import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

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
  private readonly router = inject(Router);
  private readonly socketService = inject(SocketService);

  private readonly match = signal<Match | null>(null);
  public readonly currentMatch = this.match.asReadonly();

  constructor() {
    this.socketService.on<Match>('match:found').subscribe((match) => {
      this.match.set(match);
      this.router.navigate(['/match', match.id]);
    });
    this.socketService.on<Match>('match:updated').subscribe((match) => {
      this.match.set(match);
    });
  }

  public search(): void {
    this.socketService.emit('match:search');
  }

  public cancel(): void {
    this.socketService.emit('match:cancel');
  }

  public move(cellIndex: number): void {
    this.socketService.emit('match:move', cellIndex);
  }

  public rematch(): void {
    this.socketService.emit('match:rematch');
  }
}
