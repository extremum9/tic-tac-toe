import { TestBed } from '@angular/core/testing';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { Mocked } from 'vitest';

import { SnackBar } from './snack-bar';

describe(`${SnackBar.name}`, () => {
  const setup = () => {
    const mockSnackBar: Pick<Mocked<MatSnackBar>, 'open'> = {
      open: vi.fn().mockName('MatSnackBar.open')
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: MatSnackBar,
          useValue: mockSnackBar
        }
      ]
    });
    const snackBar = TestBed.inject(SnackBar);
    const config: MatSnackBarConfig = {
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: 3000
    };

    return { mockSnackBar, snackBar, config };
  };

  it('should open warning snackbar', () => {
    const { mockSnackBar, snackBar, config } = setup();
    const message = 'Warning';

    snackBar.showWarning(message);

    expect(mockSnackBar.open).toHaveBeenCalledWith(message, '', {
      panelClass: 'snackbar-warning',
      ...config
    });
  });

  it('should open error snackbar', () => {
    const { mockSnackBar, snackBar, config } = setup();
    const message = 'Error';

    snackBar.showError(message);

    expect(mockSnackBar.open).toHaveBeenCalledWith(message, '', {
      panelClass: 'snackbar-error',
      ...config
    });
  });
});
