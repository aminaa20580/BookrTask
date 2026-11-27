import { test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { CustomersPage } from '../pages/CustomersPage';
import { testData, getCredentials, buildUniqueCustomer } from '../utils/testData';

test.describe('Bookr vendor - customers', () => {
  test('sign in, add a new customer, then log out', async ({ page }) => {
    const homePage = new HomePage(page);
    const loginPage = new LoginPage(page);
    const dashboard = new DashboardPage(page);
    const customersPage = new CustomersPage(page);

    const { urls, expected } = testData;
    const credentials = getCredentials();
    const customer = buildUniqueCustomer();

    await test.step('Open the home page', async () => {
      await homePage.open(urls.home);
      await homePage.assertLoaded(expected.homeTitle);
    });

    await test.step('Go to the login page via Sign in', async () => {
      await homePage.clickSignIn();
      await loginPage.assertLoaded();
    });

    await test.step('Log in with valid credentials', async () => {
      await loginPage.login(credentials.username, credentials.password);
      await dashboard.closeLoginPopups();
      await dashboard.assertLoggedIn(expected.businessName);
    });

    await test.step('Open Customers', async () => {
      await dashboard.openCustomers();
      await customersPage.assertLoaded();
    });

    await test.step(`Add customer ${customer.firstName} ${customer.lastName} (${customer.dialCode} ${customer.mobile})`, async () => {
      await customersPage.addCustomer(customer);
    });

    await test.step('Find the new customer in the list', async () => {
      await customersPage.assertCustomerInList(customer);
    });

    await test.step('Log out from the Bookr menu', async () => {
      await dashboard.closeLoginPopups(1_000);
      await dashboard.logout();
      await loginPage.assertLoggedOut();
    });
  });
});
