import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class SnackBar {
  private readonly snackBar = inject(MatSnackBar);
  private readonly config: MatSnackBarConfig = {
    horizontalPosition: 'end',
    verticalPosition: 'top',
    duration: 3000
  };

  public showWarning(message: string): void {
    this.snackBar.open(message, '', {
      panelClass: 'snackbar-warning',
      ...this.config
    });
  }

  public showError(message: string): void {
    this.snackBar.open(message, '', {
      panelClass: 'snackbar-error',
      ...this.config
    });
  }
}
