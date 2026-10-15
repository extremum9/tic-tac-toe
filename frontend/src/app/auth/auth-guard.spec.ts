import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { page } from 'vitest/browser';

import { createMockUser } from '../test-data';

import { authGuard } from './auth-guard';
import { AuthService, User } from './auth-service';

@Component({
  selector: 'ttt-protected',
  template: '<h1>Protected Page</h1>'
})
class Protected {}

@Component({
  selector: 'ttt-login',
  template: '<h1>Login Page</h1>'
})
class Login {}

describe(`${authGuard.name}`, () => {
  const setup = async () => {
    const mockUser = createMockUser();
    const currentUser = signal<User | null | undefined>(null);
    const mockAuthService: Pick<AuthService, 'currentUser'> = {
      currentUser
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'protected',
            component: Protected,
            canActivate: [authGuard({ loggedIn: true, otherwise: '/login' })]
          },
          {
            path: 'login',
            component: Login,
            canActivate: [authGuard({ loggedIn: false, otherwise: '/protected' })]
          }
        ]),
        {
          provide: AuthService,
          useValue: mockAuthService
        }
      ]
    });
    const harness = await RouterTestingHarness.create();

    const loginPageTitle = page.getByRole('heading', { name: 'Login Page' });
    const protectedPageTitle = page.getByRole('heading', { name: 'Protected Page' });

    return { harness, mockUser, currentUser, loginPageTitle, protectedPageTitle };
  };

  it('should allow navigation to login page if user is not logged in', async () => {
    const { harness, loginPageTitle } = await setup();
    await harness.navigateByUrl('/login', Login);

    await expect.element(loginPageTitle).toBeVisible();
  });

  it('should redirect to login page if user is not logged in', async () => {
    const { harness, loginPageTitle } = await setup();
    await harness.navigateByUrl('/protected', Login);

    await expect.element(loginPageTitle).toBeVisible();
  });

  it('should allow navigation to protected page if user is logged in', async () => {
    const { harness, mockUser, currentUser, protectedPageTitle } = await setup();
    currentUser.set(mockUser);

    await harness.navigateByUrl('/protected', Protected);

    await expect.element(protectedPageTitle).toBeVisible();
  });

  it('should redirect to protected page if user is logged in', async () => {
    const { harness, mockUser, currentUser, protectedPageTitle } = await setup();
    currentUser.set(mockUser);

    await harness.navigateByUrl('/login', Protected);

    await expect.element(protectedPageTitle).toBeVisible();
  });
});
