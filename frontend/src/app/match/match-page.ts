import {
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
  TemplateRef,
  viewChild
} from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar';
import {
  MatDialog,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { Router } from '@angular/router';

import { AuthService } from '../auth/auth-service';

import { Match, MatchService, Player } from './match-service';
import { MatchHeader } from './match-header/match-header';
import { MatchChat } from './match-chat/match-chat';

type ViewModel = {
  match: Match;
  me: Player;
  opponent: Player;
  myTurn: boolean;
};

const TIMER_TIMEOUT_MS = 50;
const TURN_DURATION_MS = 30_000;
const REMATCH_DURATION_S = 10;

@Component({
  template: `
    <div class="container flex place-content-center gap-16">
      @if (viewModel(); as vm) {
        <div class="flex flex-col">
          <ttt-match-header
            class="mb-4"
            [me]="vm.me"
            [opponent]="vm.opponent"
            [myTurn]="vm.myTurn"
          />
          <mat-progress-bar class="mb-8" mode="determinate" [value]="turnTimerProgress()" />

          <div class="grid grid-cols-3 grid-rows-3 gap-2 w-72 h-72 mb-8">
            @for (cell of vm.match.round.board; track $index) {
              <button
                class="grid place-content-center border border-white/10 rounded-lg text-5xl font-medium cursor-pointer transition-[background-color] duration-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                [class.text-red-700]="cell === vm.me.mark"
                [class.text-blue-700]="cell === vm.opponent.mark"
                type="button"
                [disabled]="cell !== null || !vm.myTurn || vm.match.round.status !== 'playing'"
                (click)="move($index)"
              >
                {{ cell }}
              </button>
            }
          </div>

          @if (vm.match.round.status === 'playing') {
            <button class="self-center error" matButton="filled" (click)="abort()">
              Abort game
            </button>
          }
        </div>

        <div class="w-full max-w-xs">
          <ttt-match-chat
            [messages]="vm.match.messages"
            [me]="vm.me"
            [opponent]="vm.opponent"
            (sent)="sendMessage($event)"
          />
        </div>

        <ng-template #gameOverDialogTemplate>
          <h2 class="text-center" matDialogTitle>
            @if (vm.match.round.draw) {
              It's a draw!
            } @else {
              {{ vm.match.round.winnerId === vm.me.id ? 'You won! 🎉' : 'You lost.' }}
            }
          </h2>
          <mat-dialog-content class="text-center">
            <p class="mb-2">
              Rematch expires in <span class="text-red-500">{{ rematchTimerSeconds() }}s</span>
            </p>
            @if (vm.match.rematchRequests.includes(vm.opponent.id)) {
              <p class="text-green-600">Your opponent wants to play again</p>
            }
          </mat-dialog-content>
          <mat-dialog-actions align="center">
            @let requestedByMe = vm.match.rematchRequests.includes(vm.me.id);
            <button matButton [disabled]="requestedByMe" cdkFocusInitial (click)="rematch()">
              <mat-icon>refresh</mat-icon>
              {{ requestedByMe ? 'Waiting for opponent...' : 'Rematch' }}
            </button>
            <button matButton (click)="leave()">
              <mat-icon>logout</mat-icon>
              Leave
            </button>
          </mat-dialog-actions>
        </ng-template>
      } @else {
        <mat-spinner />
      }
    </div>
  `,
  imports: [
    MatProgressSpinner,
    MatProgressBar,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatIcon,
    MatButton,
    MatchHeader,
    MatchChat
  ]
})
export default class MatchPage implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly matchService = inject(MatchService);
  private readonly dialog = inject(MatDialog);

  protected readonly user = this.authService.currentUser;
  protected readonly match = this.matchService.currentMatch;
  protected readonly turnTimerProgress = signal(100);
  protected readonly rematchTimerSeconds = signal(0);

  protected readonly id = input.required<string>();

  protected readonly viewModel = computed<ViewModel | undefined>(() => {
    const match = this.match();
    const user = this.user();
    if (!match || !user) {
      return;
    }

    const me = match.players.find((player) => player.id === user.id)!;
    const opponent = match.players.find((player) => player.id !== user.id)!;
    const myTurn = match.round.currentPlayerId === user.id;

    return { match, me, opponent, myTurn };
  });

  protected readonly gameOverDialogTemplate =
    viewChild<TemplateRef<unknown>>('gameOverDialogTemplate');

  private gameOverDialogRef: MatDialogRef<unknown> | null = null;

  constructor() {
    effect((onCleanup) => {
      const match = this.match();
      if (!match) {
        return;
      }

      const {
        round: { status, turnExpiresAt },
        rematchExpiresAt
      } = match;
      let timerId: number | undefined;

      if (status === 'playing' && turnExpiresAt) {
        this.closeGameOverDialog();
        const updateTurn = () => {
          const remainingMs = turnExpiresAt - Date.now();
          this.turnTimerProgress.set(
            Math.min(100, Math.max(0, (remainingMs / TURN_DURATION_MS) * 100))
          );
        };
        updateTurn();
        timerId = setInterval(updateTurn, TIMER_TIMEOUT_MS);
      } else if (status === 'finished' && rematchExpiresAt) {
        this.openGameOverDialog();
        const updateRematch = () => {
          const remainingMs = rematchExpiresAt - Date.now();
          this.rematchTimerSeconds.set(
            Math.min(REMATCH_DURATION_S, Math.max(0, Math.ceil(remainingMs / 1000)))
          );
        };
        updateRematch();
        timerId = setInterval(updateRematch, TIMER_TIMEOUT_MS);
      }

      onCleanup(() => timerId && clearInterval(timerId));
    });
  }

  public ngOnInit() {
    const match = this.match();
    const id = this.id();
    if (!match || match.id !== id) {
      this.matchService.rejoin(id);
    }
  }

  public ngOnDestroy(): void {
    if (this.gameOverDialogRef) {
      this.gameOverDialogRef.close();
    }
  }

  protected openGameOverDialog(): void {
    if (this.gameOverDialogRef) {
      return;
    }
    const template = this.gameOverDialogTemplate();
    if (template) {
      this.gameOverDialogRef = this.dialog.open(template, { disableClose: true });
    }
  }

  protected closeGameOverDialog(): void {
    if (this.gameOverDialogRef) {
      this.gameOverDialogRef.close();
      this.gameOverDialogRef = null;
    }
  }

  protected move(index: number): void {
    this.matchService.move(index);
  }

  protected rematch(): void {
    this.matchService.rematch();
  }

  protected leave(): void {
    this.matchService.leave();
  }

  protected abort(): void {
    this.router.navigateByUrl('/');
  }

  protected sendMessage(message: string): void {
    this.matchService.sendMessage(message);
  }
}
