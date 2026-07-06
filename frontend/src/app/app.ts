import { Component, signal } from '@angular/core';

@Component({
  selector: 'ttt-root',
  template: `<h1>{{ title() }}</h1>`
})
export class App {
  protected readonly title = signal('Tic Tac Toe');
}
