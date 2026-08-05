import { test as base } from '@playwright/test';

import { HomePage, LoginPage, RegisterPage } from './page-objects';
import { TopBar } from './components';
import { mockUser } from './test-data';

type Fixtures = {
  topBar: TopBar;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  login: () => Promise<void>;
};

export const test = base.extend<Fixtures>({
  topBar: async ({ page }, use) => {
    await use(new TopBar(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  login: async ({ page, loginPage }, use) => {
    await use(async () => {
      await page.route('**/users/authenticate', async (route) => {
        await route.fulfill({
          status: 200,
          json: mockUser
        });
      });
      await loginPage.goto();
      const response = page.waitForResponse('**/users/authenticate');
      await loginPage.login();
      await response;
    });
  }
});

export { expect } from '@playwright/test';
