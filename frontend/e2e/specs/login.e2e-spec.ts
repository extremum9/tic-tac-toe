import { expect, test } from '../fixtures';

test.describe('Login page', () => {
  const mockUser = {
    id: '1',
    username: 'foo'
  };

  test('should display form and redirect to home on login success', async ({ page, loginPage }) => {
    await page.route('**/users/authenticate', async (route) => {
      await route.fulfill({
        status: 200,
        json: mockUser
      });
    });
    await loginPage.goto();

    await expect(loginPage.submitButton).toBeVisible();
    await expect(loginPage.submitButton).toBeEnabled();
    await expect(loginPage.registerLink).toBeVisible();
    await expect(loginPage.registerLink).toHaveAttribute('href', '/register');

    await loginPage.usernameInput.fill('');
    await loginPage.usernameInput.blur();

    await expect(loginPage.validationErrorMessage).toBeVisible();
    await expect(loginPage.validationErrorMessage).toContainText('Username is required');

    await loginPage.usernameInput.fill('fo');

    await expect(loginPage.validationErrorMessage).toContainText(
      'Username must be at least 3 characters long'
    );

    await loginPage.usernameInput.fill('foo');

    await expect(loginPage.validationErrorMessage).not.toBeVisible();

    await loginPage.passwordInput.fill('');
    await loginPage.passwordInput.blur();

    await expect(loginPage.validationErrorMessage).toBeVisible();
    await expect(loginPage.validationErrorMessage).toContainText('Password is required');

    await loginPage.passwordInput.fill('1234');

    await expect(loginPage.validationErrorMessage).toContainText(
      'Password must be at least 8 characters long'
    );

    await loginPage.passwordInput.fill('12345678');

    await expect(loginPage.validationErrorMessage).not.toBeVisible();

    const response = page.waitForResponse('**/users/authenticate');
    await loginPage.submitButton.click();

    await expect(loginPage.submitButton).toBeDisabled();

    await response;
  });

  test('should display error message on login failure', async ({ page, loginPage }) => {
    await page.route('**/users/authenticate', async (route) => {
      await route.fulfill({
        status: 404
      });
    });
    await loginPage.goto();

    const response = page.waitForResponse('**/users/authenticate');
    await loginPage.login();
    await response;

    await expect(loginPage.submitButton).toBeEnabled();
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL('/login');
  });
});
