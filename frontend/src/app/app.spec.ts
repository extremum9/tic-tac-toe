import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { Mocked } from 'vitest';
import { of } from 'rxjs';
import { page } from 'vitest/browser';

import { App } from './app';
import { AuthService, User } from './auth/auth-service';
import { createMockUser } from './test-data';
import { provideDisabledAnimations } from './providers';
import { MatchService } from './match/match-service';
import { TimeSyncService } from './match/time-sync-service';

describe(`${App.name}`, () => {
  const setup = async () => {
    const mockUser = createMockUser();
    const currentUser = signal<User | null | undefined>(undefined);

    const mockAuthService: Pick<Mocked<AuthService>, 'getUser'> & Pick<AuthService, 'currentUser'> =
      {
        currentUser,
        getUser: vi.fn().mockName('AuthService.getUser').mockReturnValue(of())
      };
    const mockTimeSyncService: Pick<Mocked<TimeSyncService>, 'requestServerTime'> = {
      requestServerTime: vi.fn().mockName('TimeSyncService.requestServerTime')
    };
    const mockMatchService: Pick<Mocked<MatchService>, 'checkActive'> = {
      checkActive: vi.fn().mockName('MatchService.checkActive')
    };

    TestBed.configureTestingModule({
      providers: [
        provideDisabledAnimations(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: mockAuthService
        },
        {
          provide: TimeSyncService,
          useValue: mockTimeSyncService
        },
        {
          provide: MatchService,
          useValue: mockMatchService
        }
      ]
    });
    TestBed.createComponent(App);

    const routerOutlet = page.getByCss('router-outlet');
    const spinner = page.getByCss('mat-spinner');

    return {
      mockUser,
      currentUser,
      mockAuthService,
      mockTimeSyncService,
      mockMatchService,
      routerOutlet,
      spinner
    };
  };

  it('should call authService.getUser, timeSyncService.requestServerTime and matchService.checkActive on startup', async () => {
    const { mockAuthService, mockTimeSyncService, mockMatchService } = await setup();

    expect(mockAuthService.getUser).toHaveBeenCalledOnce();
    expect(mockTimeSyncService.requestServerTime).toHaveBeenCalledOnce();
    expect(mockMatchService.checkActive).toHaveBeenCalledOnce();
  });

  it('should display top bar and spinner if user is undefined', async () => {
    const { routerOutlet, spinner } = await setup();

    await expect.element(page.getByCss('ttt-top-bar')).toBeVisible();
    await expect.element(spinner).toBeVisible();
    await expect.element(routerOutlet).not.toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is logged in', async () => {
    const { mockUser, currentUser, routerOutlet, spinner } = await setup();
    currentUser.set(mockUser);

    await expect.element(spinner).not.toBeInTheDocument();
    await expect.element(routerOutlet).toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is not logged in', async () => {
    const { currentUser, routerOutlet, spinner } = await setup();
    currentUser.set(null);

    await expect.element(spinner).not.toBeInTheDocument();
    await expect.element(routerOutlet).toBeInTheDocument();
  });
});
