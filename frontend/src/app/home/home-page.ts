import { Component, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../auth/auth-service';
import { SocketService } from '../socket-service';
import { Match, MatchService } from '../match/match-service';

@Component({
  template: `
    <section>
      <div class="container text-center">
        @if (user(); as user) {
          <div class="grid place-items-center">
            @if (searching()) {
              <mat-spinner class="mb-4" [diameter]="50" />
              <p class="mb-2 text-lg">Searching for an opponent...</p>
              <p class="mb-6 text-gray-500">Estimated wait: ~5s</p>
              <button matButton="outlined" (click)="cancel()">Cancel</button>
            } @else {
              <h1 class="mb-2 text-4xl font-medium">👋 Welcome back, {{ user.username }}</h1>
              <p class="mb-6 text-lg text-gray-500">Ready for your next match?</p>
              <button matButton="filled" type="button" (click)="search()">
                <mat-icon>public</mat-icon>
                Play online
              </button>
            }
          </div>
        } @else {
          <div class="flex flex-wrap items-center justify-center gap-4">
            <a matButton="filled" routerLink="/login">Login</a>
            <a matButton="tonal" routerLink="/register">Register</a>
          </div>
        }
      </div>
    </section>
  `,
  imports: [MatButton, RouterLink, MatIcon, MatProgressSpinner]
})
export default class HomePage {
  private readonly router = inject(Router);
  private readonly socketService = inject(SocketService);
  private readonly matchService = inject(MatchService);
  protected readonly user = inject(AuthService).currentUser;

  protected readonly searching = signal(false);

  constructor() {
    this.socketService
      .on<Match>('match:found')
      .pipe(takeUntilDestroyed())
      .subscribe((match) => {
        this.searching.set(false);
        this.router.navigate(['/match', match.id], { state: { match } });
      });
  }

  protected search(): void {
    this.searching.set(true);
    this.matchService.search();
  }

  protected cancel(): void {
    this.searching.set(false);
    this.matchService.cancel();
  }
}
