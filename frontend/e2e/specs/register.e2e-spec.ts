import { expect, test } from '../fixtures';

test.describe('Register page', () => {
  const mockUser = {
    id: '1',
    username: 'foo'
  };

  test('should display form and redirect to home on register success', async ({
    page,
    registerPage
  }) => {
    await page.route('**/users', async (route) => {
      await route.fulfill({
        status: 200,
        json: mockUser
      });
    });
    await registerPage.goto();

    await expect(registerPage.submitButton).toBeVisible();
    await expect(registerPage.submitButton).toBeEnabled();
    await expect(registerPage.loginLink).toBeVisible();
    await expect(registerPage.loginLink).toHaveAttribute('href', '/login');

    await registerPage.usernameInput.fill('');
    await registerPage.usernameInput.blur();
    await expect(registerPage.validationErrorMessage).toBeVisible();
    await expect(registerPage.validationErrorMessage).toContainText('Username is required');

    await registerPage.usernameInput.fill('fo');
    await expect(registerPage.validationErrorMessage).toContainText(
      'Username must be at least 3 characters long'
    );

    await registerPage.usernameInput.fill('foo');
    await expect(registerPage.validationErrorMessage).not.toBeVisible();

    await registerPage.passwordInput.fill('');
    await registerPage.passwordInput.blur();
    await expect(registerPage.validationErrorMessage).toBeVisible();
    await expect(registerPage.validationErrorMessage).toContainText('Password is required');

    await registerPage.passwordInput.fill('1234');
    await expect(registerPage.validationErrorMessage).toContainText(
      'Password must be at least 8 characters long'
    );

    await registerPage.passwordInput.fill('12345678');
    await expect(registerPage.validationErrorMessage).not.toBeVisible();

    const response = page.waitForResponse('**/users');
    await registerPage.submitButton.click();
    await response;

    await expect(page).toHaveURL('/');
  });

  test('should display error message on register failure', async ({ page, registerPage }) => {
    await page.route('**/users', async (route) => {
      await route.fulfill({
        status: 404
      });
    });
    await registerPage.goto();

    const response = page.waitForResponse('**/users');
    await registerPage.register();
    await response;

    await expect(registerPage.submitButton).toBeEnabled();
    await expect(registerPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL('/register');
  });
});
