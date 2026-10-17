import { Component, input } from '@angular/core';

import { Player } from '../match-service';

@Component({
  selector: 'ttt-match-header',
  template: `
    <div class="grid grid-cols-3 gap-4">
      <div
        data-testid="me-wrapper"
        class="flex flex-col items-center justify-center p-2 border border-transparent text-lg rounded-lg"
        [class.border-fuchsia-500!]="myTurn()"
      >
        <span class="">You</span>
        <span class="text-red-700 font-bold">{{ me().mark }}</span>
      </div>

      <div class="flex flex-col items-center justify-center">
        <span class="mb-1 text-xs uppercase tracking-widest">Score</span>
        <div class="flex items-center gap-x-2 text-2xl font-bold">
          <span>{{ me().score }}</span>
          <span class="text-lg">-</span>
          <span>{{ opponent().score }}</span>
        </div>
      </div>

      <div
        data-testid="opponent-wrapper"
        class="flex flex-col items-center justify-center p-2 border border-transparent text-lg rounded-lg"
        [class.border-fuchsia-500!]="!myTurn()"
      >
        <span class="max-w-[60px] break-all text-center">{{ opponent().username }}</span>
        <span class="text-blue-700 font-bold">{{ opponent().mark }}</span>
      </div>
    </div>
  `
})
export class MatchHeader {
  public readonly me = input.required<Player>();
  public readonly opponent = input.required<Player>();
  public readonly myTurn = input.required<boolean>();
}
