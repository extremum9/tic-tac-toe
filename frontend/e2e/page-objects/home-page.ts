import { Locator, Page } from '@playwright/test';

export class HomePage {
  public readonly page: Page;
  public readonly title: Locator;
  public readonly description: Locator;
  public readonly loginLink: Locator;
  public readonly registerLink: Locator;
  public readonly roomsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1, name: 'TicTacToe' });
    this.description = page.getByText('The classic game');
    this.loginLink = page.getByRole('link', { name: 'Login' });
    this.registerLink = page.getByRole('link', { name: 'Register' });
    this.roomsLink = page.locator('main').getByRole('link', { name: 'Rooms' });
  }

  public async goto(): Promise<void> {
    await this.page.goto('/');
  }
}
