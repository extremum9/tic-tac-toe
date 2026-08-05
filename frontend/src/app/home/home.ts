import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { AuthService } from '../auth/auth-service';

@Component({
  template: `
    <section>
      <div class="container text-center">
        <h1 class="mb-4 text-3xl font-bold sm:text-4xl">TicTacToe</h1>
        <p class="mb-6 text-lg text-gray-600 sm:text-xl">
          The classic game. Create a room, invite a friend or join an existing match.
        </p>
        @if (user()) {
          <a matButton="filled" routerLink="/rooms">Rooms</a>
        } @else {
          <div class="flex flex-wrap items-center justify-center gap-4">
            <a matButton="filled" routerLink="/login">Login</a>
            <a matButton="tonal" routerLink="/register">Register</a>
          </div>
        }
      </div>
    </section>
  `,
  imports: [MatButton, RouterLink]
})
export default class Home {
  protected readonly user = inject(AuthService).currentUser;
}
