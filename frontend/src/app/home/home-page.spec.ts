import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { page } from 'vitest/browser';

import { AuthService, User } from '../auth/auth-service';

import HomePage from './home-page';

describe(`${HomePage.name}`, () => {
  const setup = async () => {
    const currentUser = signal<User | null | undefined>(null);

    const mockAuthService: Pick<AuthService, 'currentUser'> = {
      currentUser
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
    TestBed.createComponent(HomePage);

    const loginLink = page.getByRole('link', { name: 'Login' });
    const registerLink = page.getByRole('link', { name: 'Register' });
    const roomsLink = page.getByRole('link', { name: 'Rooms' });

    return { currentUser, loginLink, registerLink, roomsLink };
  };

  it('should display title and description', async () => {
    await setup();

    await expect.element(page.getByRole('heading', { level: 1, name: 'TicTacToe' })).toBeVisible();
    await expect
      .element(page.getByRole('paragraph', { hasText: 'The classic game' }))
      .toBeVisible();
  });

  it('should display login and register links if user is not logged in', async () => {
    const { loginLink, registerLink, roomsLink } = await setup();

    await expect.element(loginLink).toBeVisible();
    await expect.element(loginLink).toHaveAttribute('href', '/login');
    await expect.element(registerLink).toBeVisible();
    await expect.element(registerLink).toHaveAttribute('href', '/register');
    await expect.element(roomsLink).not.toBeInTheDocument();
  });

  it('should display only link to rooms page if user is logged in', async () => {
    const { currentUser, loginLink, registerLink, roomsLink } = await setup();
    currentUser.set({} as User);

    await expect.element(roomsLink).toBeVisible();
    await expect.element(roomsLink).toHaveAttribute('href', '/rooms');
    await expect.element(loginLink).not.toBeInTheDocument();
    await expect.element(registerLink).not.toBeInTheDocument();
  });
});
