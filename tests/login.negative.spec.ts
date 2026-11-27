import { test, goToLoginPage } from '../fixtures/pages';
import { getCredentials } from '../utils/testData';

test.describe('Bookr vendor - login (negative)', () => {
  test.beforeEach(async ({ homePage, loginPage }) => {
    await goToLoginPage({ homePage, loginPage });
  });

  test('refuses a wrong password', async ({ loginPage }) => {
    const { username } = getCredentials();
    await loginPage.attemptLogin(username, `wrong-${Date.now()}`);
    await loginPage.assertLoginRejected();
  });

  test('refuses an empty username and password', async ({ loginPage }) => {
    await loginPage.loginButton.click();
    await loginPage.assertLoginRejected();
  });
});
