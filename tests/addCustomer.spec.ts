import { test, goToLoginPage } from '../fixtures/pages';
import { testData, getCredentials, buildUniqueCustomer } from '../utils/testData';

test.describe('Bookr vendor - customers', () => {
  test('sign in, add a new customer, then log out', async ({ homePage, loginPage, dashboard, customersPage }) => {
    const credentials = getCredentials();
    const customer = buildUniqueCustomer();

    await test.step('Open the home page and go to login via Sign in', async () => {
      await goToLoginPage({ homePage, loginPage });
    });

    await test.step('Log in with valid credentials', async () => {
      await loginPage.login(credentials.username, credentials.password);
      await dashboard.closeLoginPopups();
      await dashboard.assertLoggedIn(testData.expected.businessName);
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
