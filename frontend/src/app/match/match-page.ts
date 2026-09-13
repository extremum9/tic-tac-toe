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

import { AuthService } from '../auth/auth-service';

import { MatchService } from './match-service';

const TIMER_TIMEOUT_MS = 50;
const TURN_DURATION_MS = 30_000;

@Component({
  template: `
    <div class="grid place-content-center container">
      @if (match(); as match) {
        <div class="flex items-center justify-between w-full max-w-sm mb-4 text-lg">
          <span [class]="myTurn() ? 'font-bold text-blue-600' : ''"
            >{{ me().username }} ({{ me().mark }})</span
          >
          <span class="text-gray-400">VS</span>
          <span [class]="!myTurn() ? 'font-bold text-red-600' : ''"
            >{{ opponent().username }} ({{ opponent().mark }})</span
          >
        </div>

        <mat-progress-bar class="max-w-sm mb-8" mode="determinate" [value]="turnTimerProgress()" />

        <div class="grid grid-cols-3 grid-rows-3 gap-2 w-72 h-72">
          @for (cell of match.round.board; track $index) {
            <button
              class="grid place-content-center border border-gray-700 rounded-lg text-5xl font-medium cursor-pointer transition-[background-color] duration-200 hover:bg-gray-800 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              [class.text-blue-600]="cell === me().mark"
              [class.text-red-600]="cell === opponent().mark"
              type="button"
              [disabled]="cell !== null || !myTurn() || match.round.status !== 'playing'"
              (click)="move($index)"
            >
              {{ cell }}
            </button>
          }
        </div>

        <ng-template #gameOverDialogTemplate>
          <h2 matDialogTitle>
            @if (match.round.draw) {
              It's a draw!
            } @else {
              {{ match.round.winnerId === me().id ? 'You won! 🎉' : 'You lost.' }}
            }
          </h2>
          <mat-dialog-content>
            <p>
              Rematch expires in <span class="text-red-600">{{ rematchTimerSeconds() }}s</span>
            </p>
            @if (match.rematchRequests.includes(opponent().id)) {
              <p class="text-green-700">Your opponent wants to play again</p>
            }
          </mat-dialog-content>
          <mat-dialog-actions align="center">
            @let requestedByMe = match.rematchRequests.includes(me().id);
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
    MatButton
  ]
})
export default class MatchPage implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly matchService = inject(MatchService);
  private readonly dialog = inject(MatDialog);

  protected readonly user = this.authService.currentUser;
  protected readonly match = this.matchService.currentMatch;
  protected readonly turnTimerProgress = signal(100);
  protected readonly rematchTimerSeconds = signal(0);

  protected readonly id = input.required<string>();

  protected readonly me = computed(() =>
    this.match()?.players.find((player) => player.id === this.user()?.id)
  );
  protected readonly opponent = computed(() =>
    this.match()?.players.find((player) => player.id !== this.user()?.id)
  );
  protected readonly myTurn = computed(
    () => this.match()?.round.currentPlayerId === this.user()?.id
  );

  protected readonly gameOverDialogTemplate =
    viewChild<TemplateRef<unknown>>('gameOverDialogTemplate');

  private dialogRef: MatDialogRef<unknown> | null = null;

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
        if (this.dialogRef) {
          this.dialogRef.close();
          this.dialogRef = null;
        }
        timerId = setInterval(() => {
          const remainingMs = turnExpiresAt - Date.now();
          this.turnTimerProgress.set(Math.max(0, (remainingMs / TURN_DURATION_MS) * 100));
        }, TIMER_TIMEOUT_MS);
      } else if (status === 'finished' && rematchExpiresAt) {
        if (!this.dialogRef) {
          this.openDialog();
        }
        timerId = setInterval(() => {
          const remainingMs = rematchExpiresAt - Date.now();
          this.rematchTimerSeconds.set(Math.max(0, Math.ceil(remainingMs / 1000)));
        }, TIMER_TIMEOUT_MS);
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
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  protected openDialog(): void {
    const template = this.gameOverDialogTemplate();
    if (template) {
      this.dialogRef = this.dialog.open(template, {
        disableClose: true,
        enterAnimationDuration: '0ms',
        exitAnimationDuration: '0ms'
      });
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
}
