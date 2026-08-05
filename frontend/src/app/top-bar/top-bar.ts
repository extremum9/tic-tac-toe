import { Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../auth/auth-service';

@Component({
  selector: 'ttt-top-bar',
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
                <a matButton routerLink="/rooms">Rooms</a>
              </li>
            }
          </ul>
        </nav>

        @if (user(); as user) {
          <div class="flex items-center gap-x-4">
            <span class="text-base">{{ user.username }}</span>
            <button matIconButton type="button" aria-label="Log out" (click)="logout()">
              <mat-icon>logout</mat-icon>
            </button>
          </div>
        }
      </div>
    </header>
  `,
  imports: [MatIcon, MatButton, RouterLink, MatIconButton]
})
export class TopBar {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected readonly user = this.authService.currentUser;

  protected logout(): void {
    this.authService.logout().subscribe(() => this.router.navigateByUrl('/'));
  }
}
