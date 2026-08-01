import { Locator, Page } from '@playwright/test';

export class RegisterPage {
  public readonly page: Page;
  public readonly title: Locator;
  public readonly usernameInput: Locator;
  public readonly passwordInput: Locator;
  public readonly submitButton: Locator;
  public readonly validationErrorMessage: Locator;
  public readonly errorMessage: Locator;
  public readonly loginLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('mat-card-title');
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Register' });
    this.validationErrorMessage = page.locator('mat-error');
    this.errorMessage = page.getByText('Try again with another username');
    this.loginLink = page.locator('main').getByRole('link', { name: 'Login' });
  }

  public async goto(): Promise<void> {
    await this.page.goto('/register');
  }

  public async register(): Promise<void> {
    await this.usernameInput.fill('foo');
    await this.passwordInput.fill('12345678');
    await this.submitButton.click();
  }
}
