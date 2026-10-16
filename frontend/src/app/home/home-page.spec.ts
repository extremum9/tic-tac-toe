import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { page } from 'vitest/browser';

import { AuthService, User } from '../auth/auth-service';
import { MatchService } from '../match/match-service';
import { createMockUser } from '../test-data';

import HomePage from './home-page';

describe(`${HomePage.name}`, () => {
  const setup = () => {
    const mockUser = createMockUser({ stats: { wins: 2, losses: 1, draws: 1 } });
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
      mockUser,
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
    const { loginLink, registerLink } = setup();

    await expect.element(loginLink).toBeVisible();
    await expect.element(loginLink).toHaveAttribute('href', '/login');
    await expect.element(registerLink).toBeVisible();
    await expect.element(registerLink).toHaveAttribute('href', '/register');
  });

  it('should display title, user stats and play button if user is logged in', async () => {
    const { mockUser, currentUser, loginLink, registerLink, playButton } = setup();
    currentUser.set(mockUser);

    await expect.element(loginLink).not.toBeInTheDocument();
    await expect.element(registerLink).not.toBeInTheDocument();

    const title = page.getByRole('heading', { level: 1 });
    await expect.element(title).toBeVisible();
    await expect.element(title).toHaveTextContent(`Welcome back, ${mockUser.username}`);

    const { wins, losses, draws } = mockUser.stats;
    const total = wins + losses + draws;
    const winRate = Math.round((wins / total) * 100);

    const totalWrapper = page.getByCss('[data-testid=total]');
    await expect.element(totalWrapper.getByRole('term')).toHaveTextContent(`${total}`);
    await expect.element(totalWrapper.getByRole('definition')).toHaveTextContent('Total');

    const winsWrapper = page.getByCss('[data-testid=wins]');
    await expect.element(winsWrapper.getByRole('term')).toHaveTextContent(`${wins}`);
    await expect.element(winsWrapper.getByRole('definition')).toHaveTextContent('Wins');

    const lossesWrapper = page.getByCss('[data-testid=losses]');
    await expect.element(lossesWrapper.getByRole('term')).toHaveTextContent(`${losses}`);
    await expect.element(lossesWrapper.getByRole('definition')).toHaveTextContent('Losses');

    const drawsWrapper = page.getByCss('[data-testid=draws]');
    await expect.element(drawsWrapper.getByRole('term')).toHaveTextContent(`${draws}`);
    await expect.element(drawsWrapper.getByRole('definition')).toHaveTextContent('Draws');

    await expect.element(page.getByText(`Win rate: ${winRate}%`)).toBeVisible();

    currentUser.set({ ...mockUser, stats: { wins: 0, losses: 0, draws: 0 } });

    await expect.element(page.getByText('Win rate: 0%')).toBeVisible();
    await expect.element(playButton).toBeVisible();
  });

  it('should call matchService.search when clicking play button', async () => {
    const {
      mockUser,
      currentUser,
      playButton,
      cancelButton,
      searchingText,
      spinner,
      mockMatchService
    } = setup();
    currentUser.set(mockUser);

    await playButton.click();

    expect(mockMatchService.search).toHaveBeenCalledOnce();
    await expect.element(playButton).not.toBeInTheDocument();
    await expect.element(spinner).toBeVisible();
    await expect.element(searchingText).toBeVisible();
    await expect.element(cancelButton).toBeVisible();
  });

  it('should call matchService.cancel when clicking cancel button', async () => {
    const { mockUser, currentUser, playButton, cancelButton, searchingText, mockMatchService } =
      setup();
    currentUser.set(mockUser);

    await playButton.click();
    await cancelButton.click();

    expect(mockMatchService.cancel).toHaveBeenCalledOnce();
    await expect.element(searchingText).not.toBeInTheDocument();
    await expect.element(cancelButton).not.toBeInTheDocument();
    await expect.element(playButton).toBeVisible();
  });
});
