import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Mocked } from 'vitest';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MatProgressSpinnerHarness } from '@angular/material/progress-spinner/testing';

import { App } from './app';
import { AuthService, User } from './auth/auth-service';
import { createMockUser } from './test-data';
import { TopBar } from './top-bar/top-bar';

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
        provideRouter([]),
        {
          provide: AuthService,
          useValue: mockAuthService
        }
      ]
    });
    const fixture = TestBed.createComponent(App);
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const hasSpinner = () => loader.hasHarness(MatProgressSpinnerHarness);

    return { mockUser, currentUser, mockAuthService, fixture, hasSpinner };
  };

  it('should call authService.getUser on initialization', async () => {
    const { mockAuthService } = await setup();

    expect(mockAuthService.getUser).toHaveBeenCalledOnce();
  });

  it('should display top bar and spinner if user is undefined', async () => {
    const { fixture, hasSpinner } = await setup();

    const topBarDebugElement = fixture.debugElement.query(By.directive(TopBar));
    expect(topBarDebugElement).toBeTruthy();

    expect(await hasSpinner()).toBe(true);

    const routerOutletDebugElement = fixture.debugElement.query(By.directive(RouterOutlet));
    expect(routerOutletDebugElement).toBeFalsy();
  });

  it('should display router outlet and hide spinner if user is loaded', async () => {
    const { mockUser, currentUser, fixture, hasSpinner } = await setup();
    currentUser.set(mockUser);

    expect(await hasSpinner()).toBe(false);

    const routerOutletDebugElement = fixture.debugElement.query(By.directive(RouterOutlet));
    expect(routerOutletDebugElement).toBeTruthy();
  });

  it('should display router outlet and hide spinner if user is null', async () => {
    const { currentUser, fixture, hasSpinner } = await setup();
    currentUser.set(null);

    expect(await hasSpinner()).toBe(false);

    const routerOutletDebugElement = fixture.debugElement.query(By.directive(RouterOutlet));
    expect(routerOutletDebugElement).toBeTruthy();
  });
});
