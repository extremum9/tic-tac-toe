import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { TopBar } from './top-bar/top-bar';

@Component({
  selector: 'ttt-root',
  template: `
    <ttt-top-bar />
    <main class="py-8">
      <router-outlet />
    </main>
  `,
  imports: [RouterOutlet, TopBar]
})
export class App {}
