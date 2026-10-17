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
import { TimeSyncService } from './time-sync-service';

type ViewModel = {
  match: Match;
  me: Player;
  opponent: Player;
  myTurn: boolean;
};

const PROGRESS_BAR_TRANSITION_MILLISECONDS = 250;
const ANIMATION_THROTTLE_MILLISECONDS = 200;
const TURN_DURATION_MILLISECONDS = 30_000;
const REMATCH_DURATION_SECONDS = 10;

@Component({
  template: `
    <div class="container flex flex-col place-content-center items-center gap-16 md:flex-row">
      @if (viewModel(); as vm) {
        <div class="flex flex-col">
          <ttt-match-header
            class="mb-4"
            [me]="vm.me"
            [opponent]="vm.opponent"
            [myTurn]="vm.myTurn"
          />
          <mat-progress-bar class="mb-8" mode="determinate" [value]="turnTimerPercentage()" />

          <div class="grid grid-cols-3 grid-rows-3 gap-2 w-72 h-72 mb-8">
            @for (cell of vm.match.board; track $index) {
              <button
                class="grid place-content-center border border-white/10 rounded-lg text-5xl font-medium cursor-pointer transition-[background-color] duration-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                [class.text-red-700]="cell === vm.me.mark"
                [class.text-blue-700]="cell === vm.opponent.mark"
                type="button"
                [disabled]="cell !== null || !vm.myTurn || vm.match.status !== 'playing'"
                (click)="move($index)"
              >
                {{ cell }}
              </button>
            }
          </div>

          @if (vm.match.status === 'playing') {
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
            @if (vm.match.draw) {
              It's a draw!
            } @else {
              {{ vm.match.winnerId === vm.me.id ? 'You won! 🎉' : 'You lost.' }}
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
  private readonly timeSyncService = inject(TimeSyncService);
  private readonly dialog = inject(MatDialog);

  protected readonly user = this.authService.currentUser;
  protected readonly match = this.matchService.currentMatch;
  protected readonly turnTimerPercentage = signal(0);
  protected readonly rematchTimerSeconds = signal(0);

  protected readonly id = input.required<string>();

  protected readonly gameOverDialogTemplate =
    viewChild<TemplateRef<unknown>>('gameOverDialogTemplate');

  protected readonly matchStatus = computed(() => this.match()?.status);
  protected readonly timerExpiresAt = computed(() => this.match()?.timerExpiresAt);

  protected readonly viewModel = computed<ViewModel | undefined>(() => {
    const match = this.match();
    const user = this.user();
    if (!match || !user) {
      return;
    }

    const me = match.players.find((player) => player.id === user.id)!;
    const opponent = match.players.find((player) => player.id !== user.id)!;
    const myTurn = match.currentPlayerId === user.id;

    return { match, me, opponent, myTurn };
  });

  private gameOverDialogRef: MatDialogRef<unknown> | null = null;

  constructor() {
    effect((onCleanup) => {
      const status = this.matchStatus();
      const timerExpiresAt = this.timerExpiresAt();
      if (!status || !timerExpiresAt) {
        return;
      }

      let requestId: number | undefined;
      if (status === 'playing') {
        this.closeGameOverDialog();
        this.turnTimerPercentage.set(100);

        let lastUpdate = performance.now();
        let firstTick = true;
        const tick = () => {
          const remainingMs = timerExpiresAt - this.timeSyncService.getServerTime();
          const now = performance.now();
          const throttleLimit = firstTick
            ? PROGRESS_BAR_TRANSITION_MILLISECONDS
            : ANIMATION_THROTTLE_MILLISECONDS;

          if (now - lastUpdate >= throttleLimit) {
            const percentage = Math.max(
              0,
              Math.min(100, (remainingMs / TURN_DURATION_MILLISECONDS) * 100)
            );
            this.turnTimerPercentage.set(percentage);
            lastUpdate = now;
            firstTick = false;
          }

          if (remainingMs > 0) {
            requestId = requestAnimationFrame(tick);
          } else {
            this.turnTimerPercentage.set(0);
          }
        };
        requestId = requestAnimationFrame(tick);
      } else if (status === 'finished') {
        this.turnTimerPercentage.set(0);
        this.openGameOverDialog();

        let lastSecond = -1;
        const tick = () => {
          const remainingMs = timerExpiresAt - this.timeSyncService.getServerTime();
          const currentSecond = Math.max(
            0,
            Math.min(REMATCH_DURATION_SECONDS, Math.ceil(remainingMs / 1000))
          );

          if (currentSecond !== lastSecond) {
            this.rematchTimerSeconds.set(currentSecond);
            lastSecond = currentSecond;
          }

          if (remainingMs > 0) {
            requestId = requestAnimationFrame(tick);
          } else {
            this.rematchTimerSeconds.set(0);
          }
        };
        requestId = requestAnimationFrame(tick);
      }

      onCleanup(() => requestId && cancelAnimationFrame(requestId));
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
    this.router.navigateByUrl('/');
  }

  protected abort(): void {
    this.router.navigateByUrl('/');
  }

  protected sendMessage(message: string): void {
    this.matchService.sendMessage(message);
  }
}
