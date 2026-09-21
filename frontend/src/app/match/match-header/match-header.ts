import { Component, input } from '@angular/core';

import { Player } from '../match-service';

@Component({
  selector: 'ttt-match-header',
  template: `
    <div class="grid grid-cols-3 items-center gap-4">
      <div
        class="flex flex-col items-center p-2 border border-transparent text-lg rounded-lg"
        [class.border-fuchsia-500!]="myTurn()"
      >
        <span>You</span>
        <span class="text-red-700 font-bold">{{ me().mark }}</span>
      </div>

      <span class="justify-self-center text-lg text-gray-400">VS</span>

      <div
        class="flex flex-col items-center p-2 border border-transparent text-lg rounded-lg"
        [class.border-fuchsia-500!]="!myTurn()"
      >
        <span>{{ opponent().username }}</span>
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
