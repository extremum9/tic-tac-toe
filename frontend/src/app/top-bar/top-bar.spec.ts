import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Mocked } from 'vitest';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { page } from 'vitest/browser';

import { provideDisabledAnimations } from '../providers';
import { AuthService, User } from '../auth/auth-service';
import { createMockUser } from '../test-data';

import { TopBar } from './top-bar';

describe(`${TopBar.name}`, () => {
  const setup = async () => {
    const mockUser = createMockUser();
    const currentUser = signal<User | null | undefined>(null);

    const mockAuthService: Pick<Mocked<AuthService>, 'logout'> & Pick<AuthService, 'currentUser'> =
      {
        currentUser,
        logout: vi.fn().mockName('AuthService.logout').mockReturnValue(of(undefined))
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
    TestBed.createComponent(TopBar);

    const logoutButton = page.getByRole('button', { name: 'Log out' });

    return {
      mockUser,
      currentUser,
      mockAuthService,
      logoutButton
    };
  };

  it('should display brand link', async () => {
    await setup();
    const brandLink = page.getByRole('link', { name: 'TicTacToe' });

    await expect.element(brandLink).toBeVisible();
    await expect.element(brandLink).toHaveAttribute('href', '/');
  });

  it('should NOT display logout button if user is not logged in', async () => {
    const { logoutButton } = await setup();

    await expect.element(logoutButton).not.toBeInTheDocument();
  });

  it('should display logout button if user is logged in', async () => {
    const { currentUser, mockUser, logoutButton } = await setup();
    currentUser.set(mockUser);

    await expect.element(page.getByText(mockUser.username)).toBeVisible();
    await expect.element(logoutButton).toBeVisible();
  });

  it('should call authService.logout and navigate to home when logout button is clicked', async () => {
    const { currentUser, mockUser, logoutButton, mockAuthService } = await setup();
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl');

    currentUser.set(mockUser);
    await logoutButton.click();

    expect(mockAuthService.logout).toHaveBeenCalledOnce();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });
});
