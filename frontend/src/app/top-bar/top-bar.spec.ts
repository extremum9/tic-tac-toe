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
    const fixture = TestBed.createComponent(TopBar);

    const getRoomsLink = () => page.getByRole('link', { name: 'Rooms' });
    const getLogoutButton = () => page.getByRole('button', { name: 'Log out' });
    const getLoginLink = () => page.getByRole('link', { name: 'Login' });

    return {
      mockUser,
      currentUser,
      mockAuthService,
      fixture,
      getRoomsLink,
      getLogoutButton,
      getLoginLink
    };
  };

  it('should display brand link', async () => {
    await setup();
    const brandLink = page.getByRole('link', { name: 'TicTacToe' });

    await expect.element(brandLink).toBeVisible();
    await expect.element(brandLink).toHaveAttribute('href', '/');
  });

  it('should display login link and hide authenticated elements if user is not logged in', async () => {
    const { getLoginLink, getRoomsLink, getLogoutButton } = await setup();

    const loginLink = getLoginLink();
    await expect.element(loginLink).toBeVisible();
    await expect.element(loginLink).toHaveAttribute('href', '/login');

    const roomsLink = getRoomsLink();
    await expect.element(roomsLink).not.toBeInTheDocument();

    const logoutButton = getLogoutButton();
    await expect.element(logoutButton).not.toBeInTheDocument();
  });

  it('should display user elements and hide login link if user is authenticated', async () => {
    const { currentUser, mockUser, getLoginLink, getRoomsLink, getLogoutButton } = await setup();
    currentUser.set(mockUser);

    await expect.element(getLoginLink()).not.toBeInTheDocument();

    const roomsLink = getRoomsLink();
    await expect.element(roomsLink).toBeVisible();
    await expect.element(roomsLink).toHaveAttribute('href', '/rooms');

    await expect.element(page.getByText(mockUser.username)).toBeVisible();
    await expect.element(getLogoutButton()).toBeVisible();
  });

  it('should call authService.logout and navigate to home on logout click', async () => {
    const { currentUser, mockUser, getLogoutButton, mockAuthService } = await setup();
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl');

    currentUser.set(mockUser);
    await getLogoutButton().click();

    expect(mockAuthService.logout).toHaveBeenCalledOnce();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });
});
