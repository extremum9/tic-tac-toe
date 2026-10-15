import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Mocked } from 'vitest';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { RouterTestingHarness } from '@angular/router/testing';
import { Location } from '@angular/common';
import { of } from 'rxjs';

import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

import { abortMatchGuard } from './abort-match-guard';
import { Match, MatchService } from './match-service';

@Component({
  template: ''
})
class TestHomePage {}

@Component({
  template: ''
})
class TestMatchPage {}

describe(`${abortMatchGuard.name}`, () => {
  const setup = async () => {
    const mockMatch = { status: 'playing' } as Match;
    const currentMatch = signal<Match | null>(null);
    const mockMatchService: Pick<Mocked<MatchService>, 'abort'> &
      Pick<MatchService, 'currentMatch'> = {
      currentMatch,
      abort: vi.fn().mockName('MatchService.abort')
    };

    const mockDialog: Pick<Mocked<MatDialog>, 'open'> = {
      open: vi.fn().mockName('MatDialog.open')
    };
    const mockDialogRef: Pick<Mocked<MatDialogRef<ConfirmDialog>>, 'afterClosed'> = {
      afterClosed: vi.fn().mockName('MatDialogRef.afterClosed')
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            component: TestHomePage
          },
          {
            path: 'match',
            component: TestMatchPage,
            canDeactivate: [abortMatchGuard]
          }
        ]),
        {
          provide: MatchService,
          useValue: mockMatchService
        },
        {
          provide: MatDialog,
          useValue: mockDialog
        }
      ]
    });
    const harness = await RouterTestingHarness.create();
    const location = TestBed.inject(Location);

    return {
      harness,
      location,
      mockMatch,
      currentMatch,
      mockMatchService,
      mockDialog,
      mockDialogRef
    };
  };

  it('should allow navigation if match status is not playing', async () => {
    const { harness, mockDialog } = await setup();
    await harness.navigateByUrl('/match', TestMatchPage);
    await harness.navigateByUrl('/', TestHomePage);

    expect(mockDialog.open).not.toHaveBeenCalled();
  });

  it('should block navigation but not abort when user cancels dialog, if match status is playing', async () => {
    const {
      harness,
      location,
      mockMatch,
      currentMatch,
      mockMatchService,
      mockDialog,
      mockDialogRef
    } = await setup();
    currentMatch.set(mockMatch);
    mockDialogRef.afterClosed.mockReturnValue(of(false));
    mockDialog.open.mockReturnValue(mockDialogRef as unknown as MatDialogRef<ConfirmDialog>);

    await harness.navigateByUrl('/match', TestMatchPage);
    await harness.navigateByUrl('/');

    expect(mockDialog.open).toHaveBeenCalledWith(ConfirmDialog, { data: { confirmText: 'Abort' } });
    expect(mockMatchService.abort).not.toHaveBeenCalled();
    expect(location.path()).toBe('/match');
  });

  it('should call MatchService.abort and allow navigation when user confirms dialog, if match status is playing', async () => {
    const {
      harness,
      location,
      mockMatch,
      currentMatch,
      mockMatchService,
      mockDialog,
      mockDialogRef
    } = await setup();
    currentMatch.set(mockMatch);
    mockDialogRef.afterClosed.mockReturnValue(of(true));
    mockDialog.open.mockReturnValue(mockDialogRef as unknown as MatDialogRef<ConfirmDialog>);

    await harness.navigateByUrl('/match', TestMatchPage);
    await harness.navigateByUrl('/', TestHomePage);

    expect(mockDialog.open).toHaveBeenCalledOnce();
    expect(mockMatchService.abort).toHaveBeenCalled();
    expect(location.path()).toBe('');
  });
});
