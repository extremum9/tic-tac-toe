import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

import { AuthService } from '../auth/auth-service';
import { MatchService } from '../match/match-service';

@Component({
  template: `
    <section>
      <div class="container text-center">
        @if (user(); as user) {
          <div class="grid place-items-center">
            @if (searching()) {
              <mat-spinner class="mb-4" [diameter]="50" />
              <p class="mb-6 text-lg">Searching for an opponent...</p>
              <button matButton="outlined" (click)="cancel()">Cancel</button>
            } @else {
              <h1 class="mb-2 text-4xl font-medium">👋 Welcome back, {{ user.username }}</h1>
              <p class="mb-6 text-lg text-gray-500">Ready for your next match?</p>

              @if (stats(); as stats) {
                <dl class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div data-testid="total" class="px-8 py-4 border border-white/10 rounded-lg">
                    <dt class="mb-2 text-3xl">{{ stats.total }}</dt>
                    <dd class="text-xs text-gray-600">Total</dd>
                  </div>
                  <div data-testid="wins" class="px-8 py-4 border border-white/10 rounded-lg">
                    <dt class="mb-2 text-3xl text-green-600">{{ stats.wins }}</dt>
                    <dd class="text-xs text-gray-600">Wins</dd>
                  </div>
                  <div data-testid="losses" class="px-8 py-4 border border-white/10 rounded-lg">
                    <dt class="mb-2 text-3xl text-red-600">{{ stats.losses }}</dt>
                    <dd class="text-xs text-gray-600">Losses</dd>
                  </div>
                  <div data-testid="draws" class="px-8 py-4 border border-white/10 rounded-lg">
                    <dt class="mb-2 text-3xl text-orange-600">{{ stats.draws }}</dt>
                    <dd class="text-xs text-gray-600">Draws</dd>
                  </div>
                </dl>
                <p class="mb-6 text-gray-500">
                  Win rate: <span class="font-medium text-white">{{ stats.winRate }}%</span>
                </p>
              }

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
  private readonly matchService = inject(MatchService);
  protected readonly user = inject(AuthService).currentUser;

  protected readonly searching = signal(false);

  protected readonly stats = computed(() => {
    const user = this.user();
    if (!user) {
      return;
    }
    const { wins, losses, draws } = user.stats;
    const total = wins + losses + draws;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

    return { total, wins, losses, draws, winRate };
  });

  protected search(): void {
    this.searching.set(true);
    this.matchService.search();
  }

  protected cancel(): void {
    this.searching.set(false);
    this.matchService.cancel();
  }
}
