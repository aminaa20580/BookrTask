import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { CustomersPage } from '../pages/CustomersPage';
import { testData, getCredentials } from '../utils/testData';

type Pages = {
  homePage: HomePage;
  loginPage: LoginPage;
  dashboard: DashboardPage;
  customersPage: CustomersPage;
};

/**
 * `test` with the page objects ready to use, e.g.
 *   test('...', async ({ loginPage, customersPage }) => { ... })
 */
export const test = base.extend<Pages>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboard: async ({ page }, use) => use(new DashboardPage(page)),
  customersPage: async ({ page }, use) => use(new CustomersPage(page)),
});

export { expect };

/** Home page -> Sign in: leaves the browser on the login page. */
export async function goToLoginPage({ homePage, loginPage }: Pick<Pages, 'homePage' | 'loginPage'>): Promise<void> {
  await homePage.open(testData.urls.home);
  await homePage.assertLoaded(testData.expected.homeTitle);
  await homePage.clickSignIn();
  await loginPage.assertLoaded();
}

/** Full login with the .env credentials; closes the popups shown after login. */
export async function loginAsVendor(pages: Pick<Pages, 'homePage' | 'loginPage' | 'dashboard'>): Promise<void> {
  const { username, password } = getCredentials();
  await goToLoginPage(pages);
  await pages.loginPage.login(username, password);
  await pages.dashboard.closeLoginPopups();
  await pages.dashboard.assertLoggedIn(testData.expected.businessName);
}
