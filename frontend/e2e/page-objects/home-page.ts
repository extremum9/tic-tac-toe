import { Locator, Page } from '@playwright/test';

import { mockUser } from '../test-data';

export class HomePage {
  public readonly page: Page;
  public readonly title: Locator;
  public readonly playButton: Locator;
  public readonly loginLink: Locator;
  public readonly registerLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', {
      level: 1,
      name: `Welcome back, ${mockUser.username}`
    });
    this.playButton = page.getByRole('button', { name: 'Play' });
    this.loginLink = page.getByRole('link', { name: 'Login' });
    this.registerLink = page.getByRole('link', { name: 'Register' });
  }

  public async goto(): Promise<void> {
    await this.page.goto('/');
  }
}
