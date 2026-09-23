import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';

import { provideDisabledAnimations } from '../providers';

import { ConfirmDialog, ConfirmDialogData } from './confirm-dialog';

describe(`${ConfirmDialog.name}`, () => {
  const setup = async (mockData: Partial<ConfirmDialogData> = {}) => {
    const mockDialogData: ConfirmDialogData = {
      ...mockData
    };

    const mockDialogRef: Pick<MatDialogRef<ConfirmDialog>, 'close'> = {
      close: vi.fn().mockName('MatDialogRef.close')
    };

    TestBed.configureTestingModule({
      providers: [
        provideDisabledAnimations(),
        {
          provide: MAT_DIALOG_DATA,
          useValue: mockDialogData
        },
        {
          provide: MatDialogRef,
          useValue: mockDialogRef
        }
      ]
    });
    TestBed.createComponent(ConfirmDialog);

    const cancelButton = page.getByRole('button', { name: 'Cancel' });

    return {
      cancelButton,
      mockDialogData,
      mockDialogRef
    };
  };

  it('should display content', async () => {
    await setup();

    await expect.element(page.getByText('Are you sure you want to continue?')).toBeVisible();
  });

  it('should display actions', async () => {
    const { cancelButton } = await setup();

    await expect.element(cancelButton).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Confirm' })).toBeVisible();
  });

  it('should display custom confirm text if provided', async () => {
    const confirmText = 'Leave';
    await setup({ confirmText });

    await expect.element(page.getByRole('button', { name: confirmText })).toBeVisible();
  });

  it('should emit nothing when clicking cancel button', async () => {
    const { cancelButton, mockDialogRef } = await setup();
    await cancelButton.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith('');
  });

  it('should emit `true` when clicking confirm button', async () => {
    const { mockDialogRef } = await setup();
    await page.getByRole('button', { name: 'Confirm' }).click();

    expect(mockDialogRef.close).toHaveBeenCalledWith(true);
  });
});
