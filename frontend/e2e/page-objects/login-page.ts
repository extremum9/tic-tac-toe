import { Locator, Page } from '@playwright/test';

import { mockUser } from '../test-data';

export class LoginPage {
  public readonly page: Page;
  public readonly title: Locator;
  public readonly usernameInput: Locator;
  public readonly passwordInput: Locator;
  public readonly submitButton: Locator;
  public readonly validationErrorMessage: Locator;
  public readonly errorMessage: Locator;
  public readonly registerLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('mat-card-title');
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Login' });
    this.validationErrorMessage = page.locator('mat-error');
    this.errorMessage = page.getByText('The email or password is incorrect');
    this.registerLink = page.getByRole('link', { name: 'Register' });
  }

  public async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  public async login(): Promise<void> {
    await this.usernameInput.fill(mockUser.username);
    await this.passwordInput.fill('12345678');
    await this.submitButton.click();
  }
}
