import { Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent
} from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';

export type ConfirmDialogData = {
  confirmText?: string;
};

@Component({
  template: `
    <mat-dialog-content>
      <p class="text-lg">Are you sure you want to continue?</p>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button matButton matDialogClose>Cancel</button>
      <button matButton [matDialogClose]="true">
        {{ data.confirmText || 'Confirm' }}
      </button>
    </mat-dialog-actions>
  `,
  imports: [MatDialogClose, MatButton, MatDialogActions, MatDialogContent]
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}
