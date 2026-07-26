import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { AuthService } from '../auth/auth-service';

@Component({
  selector: 'ttt-top-bar',
  imports: [MatIcon, MatButton, RouterLink, MatIconButton],
  template: `
    <header class="text-[var(--mat-sys-primary)] bg-[var(--mat-sys-primary-container)]">
      <div
        class="container flex flex-wrap items-center justify-between gap-4 min-h-14 py-1.5 md:min-h-16"
      >
        <nav aria-label="Primary">
          <ul class="flex items-center gap-x-4">
            <li>
              <a class="text-lg font-medium sm:text-xl" routerLink="/">TicTacToe</a>
            </li>
            @if (user()) {
              <li>
                <a routerLink="/rooms" matButton>Rooms</a>
              </li>
            }
          </ul>
        </nav>

        <div class="flex items-center gap-x-4">
          @if (user(); as user) {
            <span class="text-sm font-medium">{{ user.username }}</span>
            <button matIconButton type="button" aria-label="Log out">
              <mat-icon>logout</mat-icon>
            </button>
          } @else {
            <a matButton routerLink="/login">Login</a>
          }
        </div>
      </div>
    </header>
  `
})
export class TopBar {
  private readonly authService = inject(AuthService);

  protected readonly user = this.authService.currentUser;
}
