import { CanDeactivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map, of, tap } from 'rxjs';

import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

import { MatchService } from './match-service';

export const abortMatchGuard: CanDeactivateFn<unknown> = () => {
  const matchService = inject(MatchService);
  if (matchService.currentMatch()?.round.status === 'playing') {
    return inject(MatDialog)
      .open(ConfirmDialog, { data: { confirmText: 'Abort' } })
      .afterClosed()
      .pipe(
        map(Boolean),
        tap((confirmed) => {
          if (confirmed) {
            matchService.abort();
          }
        })
      );
  }

  return of(true);
};
