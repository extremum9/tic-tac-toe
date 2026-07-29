import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Mocked } from 'vitest';
import { of } from 'rxjs';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';
import { page } from 'vitest/browser';

import { App } from './app';
import { AuthService, User } from './auth/auth-service';
import { createMockUser } from './test-data';
import { provideDisabledAnimations } from './providers';

describe(`${App.name}`, () => {
  const setup = async () => {
    const mockUser = createMockUser();
    const currentUser = signal<User | null | undefined>(undefined);

    const mockAuthService: Pick<Mocked<AuthService>, 'getUser'> & Pick<AuthService, 'currentUser'> =
      {
        currentUser,
        getUser: vi.fn().mockName('AuthService.getUser').mockReturnValue(of())
      };

    TestBed.configureTestingModule({
      providers: [
        provideDisabledAnimations(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: mockAuthService
        }
      ]
    });
    const fixture = TestBed.createComponent(App);
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const getRouterOutlet = () => page.getByCss('router-outlet');
    const hasSpinner = () => loader.hasHarness(MatProgressSpinnerHarness);

    return { mockUser, currentUser, mockAuthService, fixture, getRouterOutlet, hasSpinner };
  };

  it('should call authService.getUser on initialization', async () => {
    const { mockAuthService } = await setup();

    expect(mockAuthService.getUser).toHaveBeenCalledOnce();
  });

  it('should display top bar and spinner if user is undefined', async () => {
    const { getRouterOutlet, hasSpinner } = await setup();

    const topbar = page.getByCss('ttt-top-bar');
    expect(topbar).toBeVisible();

    expect(await hasSpinner()).toBe(true);

    const routerOutlet = getRouterOutlet();
    expect(routerOutlet).not.toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is loaded', async () => {
    const { mockUser, currentUser, getRouterOutlet, hasSpinner } = await setup();
    currentUser.set(mockUser);

    expect(await hasSpinner()).toBe(false);

    const routerOutlet = getRouterOutlet();
    expect(routerOutlet).toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is null', async () => {
    const { currentUser, getRouterOutlet, hasSpinner } = await setup();
    currentUser.set(null);

    expect(await hasSpinner()).toBe(false);

    const routerOutlet = getRouterOutlet();
    expect(routerOutlet).toBeInTheDocument();
  });
});
