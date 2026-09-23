import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

import { User } from '../auth/auth-service';
import { SocketService } from '../socket-service';
import { SnackBar } from '../snack-bar/snack-bar';

export type Mark = 'X' | 'O';

export type Board = (Mark | null)[];

export type Player = User & {
  mark: Mark;
};

export type Round = {
  number: number;
  board: Board;
  currentPlayerId: string;
  status: 'playing' | 'finished';
  winnerId: string | null;
  draw: boolean;
  turnExpiresAt: number | null;
};

export type Message = {
  senderId: string;
  text: string;
  timestamp: number;
};

export type Match = {
  id: string;
  players: Player[];
  round: Round;
  rematchRequests: string[];
  rematchExpiresAt: number | null;
  messages: Message[];
};

@Injectable({ providedIn: 'root' })
export class MatchService {
  private readonly router = inject(Router);
  private readonly socketService = inject(SocketService);
  private readonly snackBar = inject(SnackBar);

  private readonly match = signal<Match | null>(null);
  public readonly currentMatch = this.match.asReadonly();

  constructor() {
    this.socketService.on<{ id: string }>('match:active').subscribe((match) => {
      this.router.navigate(['/match', match.id]);
    });
    this.socketService.on<Match>('match:found').subscribe((match) => {
      this.match.set(match);
      this.router.navigate(['/match', match.id]);
    });
    this.socketService.on('match:not_found').subscribe(() => {
      this.router.navigateByUrl('/');
      this.snackBar.showError('Match unavailable');
    });
    this.socketService.on<Match>('match:updated').subscribe((match) => {
      this.match.set(match);
    });
    this.socketService.on('match:closed').subscribe(() => this.clear());
    this.socketService.on<{ username: string }>('match:opponent_left').subscribe((opponent) => {
      this.clear();
      this.snackBar.showWarning(`${opponent.username} left the game.`);
    });
    this.socketService.on<{ username: string }>('match:opponent_aborted').subscribe((opponent) => {
      this.clear();
      this.snackBar.showWarning(`${opponent.username} aborted the game.`);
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

  public rejoin(matchId: string): void {
    this.socketService.emit('match:rejoin', matchId);
  }

  public leave(): void {
    this.socketService.emit('match:leave');
    this.clear();
  }

  public abort(): void {
    this.socketService.emit('match:abort');
    this.match.set(null);
  }

  public checkActive(): void {
    this.socketService.emit('match:check_active');
  }

  public sendMessage(message: string): void {
    this.socketService.emit('match:send_message', message);
  }

  private clear(): void {
    this.match.set(null);
    this.router.navigateByUrl('/');
  }
}
