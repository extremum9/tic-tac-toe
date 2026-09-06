import { Component, computed, inject } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar';

import { AuthService } from '../auth/auth-service';

import { MatchService } from './match-service';

@Component({
  imports: [MatProgressSpinner, MatProgressBar],
  template: `
    <div class="grid place-content-center container">
      @if (match(); as match) {
        <div class="flex items-center justify-between w-full max-w-sm mb-4 text-lg">
          <span [class]="myTurn() ? 'font-bold text-blue-600' : ''"
            >{{ me()?.username }} ({{ me()?.mark }})</span
          >
          <span class="text-gray-400">VS</span>
          <span [class]="!myTurn() ? 'font-bold text-red-600' : ''"
            >{{ opponent()?.username }} ({{ opponent()?.mark }})</span
          >
        </div>

        <mat-progress-bar class="max-w-sm mb-8" mode="determinate" [value]="30" />

        <div class="grid grid-cols-3 grid-rows-3 gap-2 w-72 h-72">
          @for (cell of match.round.board; track $index) {
            <button
              class="grid place-content-center border border-gray-700 rounded-lg text-5xl font-medium cursor-pointer transition-[background-color] duration-200 hover:bg-gray-800 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              [class.text-blue-600]="cell === me()?.mark"
              [class.text-red-600]="cell === opponent()?.mark"
              type="button"
              [disabled]="cell !== null || !myTurn() || match.round.status !== 'playing'"
            >
              {{ cell }}
            </button>
          }
        </div>
      } @else {
        <mat-spinner />
      }
    </div>
  `
})
export default class MatchPage {
  private readonly authService = inject(AuthService);
  private readonly matchService = inject(MatchService);

  protected readonly user = this.authService.currentUser;
  protected readonly match = this.matchService.currentMatch;

  protected readonly me = computed(() =>
    this.match()?.players.find((player) => player.id === this.user()?.id)
  );
  protected readonly opponent = computed(() =>
    this.match()?.players.find((player) => player.id !== this.user()?.id)
  );
  protected readonly myTurn = computed(
    () => this.match()?.round.currentPlayerId === this.user()?.id
  );
}
