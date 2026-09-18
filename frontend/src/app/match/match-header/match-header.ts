import { Component, input } from '@angular/core';

import { Player } from '../match-service';

@Component({
  selector: 'ttt-match-header',
  template: `
    <div class="flex items-center justify-between w-full max-w-sm mb-4 text-lg">
      <span [class]="myTurn() ? 'font-bold text-blue-600' : ''"
        >{{ me().username }} ({{ me().mark }})</span
      >
      <span class="text-gray-400">VS</span>
      <span [class]="!myTurn() ? 'font-bold text-red-600' : ''"
        >{{ opponent().username }} ({{ opponent().mark }})</span
      >
    </div>
  `,
  imports: []
})
export class MatchHeader {
  public readonly me = input.required<Player>();
  public readonly opponent = input.required<Player>();
  public readonly myTurn = input.required<boolean>();
}
