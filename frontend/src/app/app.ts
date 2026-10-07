import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

import { TopBar } from './top-bar/top-bar';
import { AuthService } from './auth/auth-service';
import { MatchService } from './match/match-service';
import { TimeSyncService } from './match/time-sync-service';

@Component({
  selector: 'ttt-root',
  template: `
    <ttt-top-bar />
    <main class="grow py-8">
      @if (user() === undefined) {
        <div class="grid place-items-center">
          <mat-spinner />
        </div>
      } @else {
        <router-outlet />
      }
    </main>
  `,
  host: {
    class: 'flex flex-col h-full'
  },
  imports: [RouterOutlet, TopBar, MatProgressSpinner]
})
export class App {
  private readonly authService = inject(AuthService);
  private readonly timeSyncService = inject(TimeSyncService);
  private readonly matchService = inject(MatchService);

  protected readonly user = this.authService.currentUser;

  constructor() {
    this.authService.getUser().subscribe();
    this.timeSyncService.requestServerTime();
    this.matchService.checkActive();
  }
}
