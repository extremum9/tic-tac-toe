import { Locator, Page } from '@playwright/test';

import { mockUser } from '../test-data';

export class TopBar {
  public readonly page: Page;
  public readonly brandLink: Locator;
  public readonly roomsLink: Locator;
  public readonly username: Locator;
  public readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.brandLink = page.getByRole('link', { name: 'TicTacToe' });
    this.roomsLink = page.locator('header').getByRole('link', { name: 'Rooms' });
    this.username = page.getByText(mockUser.username);
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
  }
}
