import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import { MatFormField, MatInput, MatSuffix } from '@angular/material/input';
import { DatePipe } from '@angular/common';

import { Message, Player } from '../match-service';

@Component({
  selector: 'ttt-match-chat',
  template: `
    <mat-card class="h-[400px]">
      <mat-card-header class="p-4! border-b border-white/10">
        <mat-card-title class="text-base!">Game chat</mat-card-title>
      </mat-card-header>

      <mat-card-content class="flex! flex-col! flex-1 gap-y-3 p-4! overflow-y-auto">
        @for (message of messages(); track message.timestamp) {
          @let me = message.senderId === this.me().id;
          <div class="flex flex-col gap-y-1" [class.items-end]="me" [class.items-start]="!me">
            <span class="text-xs text-gray-500">
              {{ me ? 'You' : opponent().username }}
            </span>
            <div
              class="flex items-end gap-x-2 max-w-[85%] p-2 rounded-xl"
              [class.bg-fuchsia-900]="me"
              [class.bg-neutral-800]="!me"
            >
              <span class="min-w-0 break-words text-sm"> {{ message.text }} </span>
              <span class="text-[0.625rem] text-white/50 leading-none">{{
                message.timestamp | date: 'shortTime'
              }}</span>
            </div>
          </div>
        } @empty {
          <p class="grid place-content-center flex-1 text-sm text-gray-500">
            No messages yet. Say hi!
          </p>
        }
      </mat-card-content>

      <mat-card-actions class="p-3! border-t border-white/10">
        <mat-form-field subscriptSizing="dynamic">
          <input
            matInput
            [(ngModel)]="text"
            maxlength="255"
            placeholder="Say something..."
            (keydown.enter)="send()"
          />
          <button
            class="mr-2"
            matIconButton
            matSuffix
            aria-label="Send message"
            [disabled]="!text().trim()"
            (click)="send()"
          >
            <mat-icon>send</mat-icon>
          </button>
        </mat-form-field>
      </mat-card-actions>
    </mat-card>
  `,
  imports: [
    FormsModule,
    MatIconButton,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatCardActions,
    MatFormField,
    MatInput,
    MatSuffix,
    DatePipe
  ]
})
export class MatchChat {
  protected readonly text = signal('');

  public readonly messages = input.required<Message[]>();
  public readonly me = input.required<Player>();
  public readonly opponent = input.required<Player>();

  public readonly sent = output<string>();

  protected send(): void {
    const text = this.text().trim();
    if (!text) {
      return;
    }
    this.sent.emit(text);
    this.text.set('');
  }
}
