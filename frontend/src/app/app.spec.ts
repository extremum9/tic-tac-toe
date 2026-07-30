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

    const getRouterOutlet = () => page.getByCss('router-outlet');
    const getSpinner = () => page.getByCss('mat-spinner');

    return { mockUser, currentUser, mockAuthService, fixture, getRouterOutlet, getSpinner };
  };

  it('should call authService.getUser on initialization', async () => {
    const { mockAuthService } = await setup();

    expect(mockAuthService.getUser).toHaveBeenCalledOnce();
  });

  it('should display top bar and spinner if user is undefined', async () => {
    const { getRouterOutlet, getSpinner } = await setup();

    const topbar = page.getByCss('ttt-top-bar');
    await expect.element(topbar).toBeVisible();

    await expect.element(getSpinner()).toBeVisible();

    const routerOutlet = getRouterOutlet();
    await expect.element(routerOutlet).not.toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is loaded', async () => {
    const { mockUser, currentUser, getRouterOutlet, getSpinner } = await setup();
    currentUser.set(mockUser);

    await expect.element(getSpinner()).not.toBeInTheDocument();

    const routerOutlet = getRouterOutlet();
    await expect.element(routerOutlet).toBeInTheDocument();
  });

  it('should display router outlet and hide spinner if user is null', async () => {
    const { currentUser, getRouterOutlet, getSpinner } = await setup();
    currentUser.set(null);

    await expect.element(getSpinner()).not.toBeInTheDocument();

    const routerOutlet = getRouterOutlet();
    await expect.element(routerOutlet).toBeInTheDocument();
  });
});
