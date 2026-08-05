import { expect, test } from '../fixtures';

test.describe('Home page', () => {
  test('should display hero section', async ({ homePage, login }) => {
    await homePage.goto();

    await expect(homePage.title).toBeVisible();
    await expect(homePage.description).toBeVisible();
    await expect(homePage.loginLink).toBeVisible();
    await expect(homePage.registerLink).toBeVisible();
    await expect(homePage.roomsLink).not.toBeAttached();

    await login();

    await expect(homePage.roomsLink).toBeVisible();
    await expect(homePage.roomsLink).toHaveAttribute('href', '/rooms');
    await expect(homePage.loginLink).not.toBeAttached();
    await expect(homePage.registerLink).not.toBeAttached();
  });

  test('should display top bar', async ({ page, homePage, topBar, login }) => {
    await page.route('**/users/logout', async (route) => {
      await route.fulfill({
        status: 200
      });
    });
    await homePage.goto();

    await expect(topBar.brandLink).toBeVisible();
    await expect(topBar.brandLink).toHaveAttribute('href', '/');
    await expect(topBar.roomsLink).not.toBeAttached();
    await expect(topBar.logoutButton).not.toBeAttached();

    await login();

    await expect(topBar.roomsLink).toBeVisible();
    await expect(topBar.roomsLink).toHaveAttribute('href', '/rooms');
    await expect(topBar.username).toBeVisible();
    await expect(topBar.logoutButton).toBeVisible();

    const response = page.waitForResponse('**/users/logout');
    await topBar.logoutButton.click();
    await response;

    await expect(page).toHaveURL('/');
    await expect(topBar.username).not.toBeAttached();
  });
});
