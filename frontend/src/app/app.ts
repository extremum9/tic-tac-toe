import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'ttt-root',
  imports: [RouterOutlet],
  template: `
    <main class="py-8">
      <router-outlet />
    </main>
  `
})
export class App {}
