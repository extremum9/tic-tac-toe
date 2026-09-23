import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { page } from 'vitest/browser';

import { AuthService, User } from '../auth/auth-service';
import { MatchService } from '../match/match-service';

import HomePage from './home-page';

describe(`${HomePage.name}`, () => {
  const setup = async () => {
    const currentUser = signal<User | null | undefined>(null);

    const mockAuthService: Pick<AuthService, 'currentUser'> = {
      currentUser
    };
    const mockMatchService: Pick<MatchService, 'search' | 'cancel'> = {
      search: vi.fn().mockName('MatchService.search'),
      cancel: vi.fn().mockName('MatchService.cancel')
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: mockAuthService
        },
        {
          provide: MatchService,
          useValue: mockMatchService
        }
      ]
    });
    TestBed.createComponent(HomePage);

    const loginLink = page.getByRole('link', { name: 'Login' });
    const registerLink = page.getByRole('link', { name: 'Register' });
    const playButton = page.getByRole('button', { name: 'Play online' });
    const cancelButton = page.getByRole('button', { name: 'Cancel' });
    const searchingText = page.getByText('Searching for an opponent');
    const spinner = page.getByCss('mat-spinner');

    return {
      currentUser,
      loginLink,
      registerLink,
      playButton,
      cancelButton,
      searchingText,
      spinner,
      mockMatchService
    };
  };

  it('should display login and register links if user is not logged in', async () => {
    const { loginLink, registerLink } = await setup();

    await expect.element(loginLink).toBeVisible();
    await expect.element(loginLink).toHaveAttribute('href', '/login');
    await expect.element(registerLink).toBeVisible();
    await expect.element(registerLink).toHaveAttribute('href', '/register');
  });

  it('should display title and play button if user is logged in', async () => {
    const { currentUser, loginLink, registerLink, playButton } = await setup();
    const mockUsername = 'foo';
    currentUser.set({ username: mockUsername } as User);

    await expect.element(loginLink).not.toBeInTheDocument();
    await expect.element(registerLink).not.toBeInTheDocument();

    const title = page.getByRole('heading', { level: 1 });
    await expect.element(title).toBeVisible();
    await expect.element(title).toHaveTextContent('Welcome back');
    await expect.element(title).toHaveTextContent(mockUsername);

    await expect.element(playButton).toBeVisible();
  });

  it('should call matchService.search when play button is clicked', async () => {
    const { currentUser, playButton, cancelButton, searchingText, spinner, mockMatchService } =
      await setup();
    currentUser.set({} as User);

    await playButton.click();

    expect(mockMatchService.search).toHaveBeenCalledOnce();
    await expect.element(playButton).not.toBeInTheDocument();
    await expect.element(spinner).toBeVisible();
    await expect.element(searchingText).toBeVisible();
    await expect.element(cancelButton).toBeVisible();
  });

  it('should call matchService.cancel when cancel button is clicked', async () => {
    const { currentUser, playButton, cancelButton, searchingText, mockMatchService } =
      await setup();
    currentUser.set({} as User);

    await playButton.click();
    await cancelButton.click();

    expect(mockMatchService.cancel).toHaveBeenCalledOnce();
    await expect.element(searchingText).not.toBeInTheDocument();
    await expect.element(cancelButton).not.toBeInTheDocument();
    await expect.element(playButton).toBeVisible();
  });
});
