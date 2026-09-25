import { Mocked } from 'vitest';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { SocketService } from '../socket-service';
import { SnackBar } from '../snack-bar/snack-bar';

import { MatchService } from './match-service';

describe(`${MatchService.name}`, () => {
  const setup = () => {
    const mockMatch = { id: '1' };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mockSocketEventResults = new Map<string, Subject<any>>();
    const mockSocketService: Pick<Mocked<SocketService>, 'on' | 'emit'> = {
      on: vi
        .fn((eventName: string) => {
          mockSocketEventResults.set(eventName, new Subject());

          return mockSocketEventResults.get(eventName)!.asObservable();
        })
        .mockName('SocketService.on'),
      emit: vi.fn().mockName('SocketService.emit')
    };

    const mockRouter: Pick<Mocked<Router>, 'navigate' | 'navigateByUrl'> = {
      navigate: vi.fn().mockName('Router.navigate'),
      navigateByUrl: vi.fn().mockName('Router.navigateByUrl')
    };

    const mockSnackBar: Pick<Mocked<SnackBar>, 'showError' | 'showWarning'> = {
      showWarning: vi.fn().mockName('SnackBar.showWarning'),
      showError: vi.fn().mockName('Snackbar.showError')
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: SocketService, useValue: mockSocketService },
        { provide: SnackBar, useValue: mockSnackBar }
      ]
    });
    const matchService = TestBed.inject(MatchService);

    return {
      matchService,
      mockMatch,
      mockSocketEventResults,
      mockSocketService,
      mockRouter,
      mockSnackBar
    };
  };

  it('should redirect to match page on `match:active`', () => {
    const {
      mockMatch: { id },
      mockSocketEventResults,
      mockRouter
    } = setup();

    mockSocketEventResults.get('match:active')?.next({ id });

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/match', id]);
  });

  it('should set match and redirect to match page on `match:found`', () => {
    const { matchService, mockMatch, mockSocketEventResults, mockRouter } = setup();
    const { id } = mockMatch;

    mockSocketEventResults.get('match:found')?.next({ id });

    expect(matchService.currentMatch()).toEqual(mockMatch);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/match', id]);
  });

  it('should redirect to home page and display error snackbar on `match:not_found`', () => {
    const { mockSocketEventResults, mockRouter, mockSnackBar } = setup();

    mockSocketEventResults.get('match:not_found')?.next(undefined);

    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
    expect(mockSnackBar.showError).toHaveBeenCalledWith('Match unavailable');
  });

  it('should update match on `match:updated`', () => {
    const { matchService, mockMatch, mockSocketEventResults } = setup();

    mockSocketEventResults.get('match:updated')?.next(mockMatch);

    expect(matchService.currentMatch()).toEqual(mockMatch);
  });

  it('should clear match and redirect to home page on `match:closed`', () => {
    const { matchService, mockSocketEventResults, mockRouter } = setup();

    mockSocketEventResults.get('match:closed')?.next(undefined);

    expect(matchService.currentMatch()).toBe(null);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should clear match, redirect to home page and display warning snackbar on `match:opponent_left`', () => {
    const { matchService, mockSocketEventResults, mockRouter, mockSnackBar } = setup();
    const mockUsername = 'foo';

    mockSocketEventResults.get('match:opponent_left')?.next({ username: mockUsername });

    expect(matchService.currentMatch()).toBe(null);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
    expect(mockSnackBar.showWarning).toHaveBeenCalledWith(`${mockUsername} left the game.`);
  });

  it('should clear match, redirect to home page and display warning snackbar on `match:opponent_aborted`', () => {
    const { matchService, mockSocketEventResults, mockRouter, mockSnackBar } = setup();
    const mockUsername = 'foo';

    mockSocketEventResults.get('match:opponent_aborted')?.next({ username: mockUsername });

    expect(matchService.currentMatch()).toBe(null);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
    expect(mockSnackBar.showWarning).toHaveBeenCalledWith(`${mockUsername} aborted the game.`);
  });

  it('should emit `match:search`', () => {
    const { matchService, mockSocketService } = setup();
    matchService.search();

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:search');
  });

  it('should emit `match:cancel`', () => {
    const { matchService, mockSocketService } = setup();
    matchService.cancel();
    expect(mockSocketService.emit).toHaveBeenCalledWith('match:cancel');
  });

  it('should emit `match:move`', () => {
    const { matchService, mockSocketService } = setup();
    const mockCellIndex = 1;

    matchService.move(mockCellIndex);

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:move', mockCellIndex);
  });

  it('should emit `match:rematch`', () => {
    const { matchService, mockSocketService } = setup();
    matchService.rematch();

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:rematch');
  });

  it('should emit `match:rejoin`', () => {
    const {
      matchService,
      mockMatch: { id },
      mockSocketService
    } = setup();
    matchService.rejoin(id);

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:rejoin', id);
  });

  it('should emit `match:leave`, clear match and redirect to home page', () => {
    const { matchService, mockSocketService, mockRouter } = setup();
    matchService.leave();

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:leave');
    expect(matchService.currentMatch()).toBe(null);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should emit `match:abort` and clear match without redirection', () => {
    const { matchService, mockSocketService, mockRouter } = setup();
    matchService.abort();

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:abort');
    expect(matchService.currentMatch()).toBe(null);
    expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should emit `match:check_active`', () => {
    const { matchService, mockSocketService } = setup();
    matchService.checkActive();

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:check_active');
  });

  it('should emit `match:send_message`', () => {
    const { matchService, mockSocketService } = setup();
    const mockMessage = 'foo';

    matchService.sendMessage(mockMessage);

    expect(mockSocketService.emit).toHaveBeenCalledWith('match:send_message', mockMessage);
  });
});
