import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Vendor login: https://vendor.bookr.co/auth */
export class LoginPage extends BasePage {
  readonly heading: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByText('Log in to book and manage your appointments');
    // Input ids change on every load, so locate the fields by type.
    this.usernameInput = page.locator('input[type="text"]').first();
    this.passwordInput = page.locator('input[type="password"]');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/vendor\.bookr\.co\/auth/);
    await expect(this.heading).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
  }

  /** Logs in and checks it worked. */
  async login(username: string, password: string): Promise<void> {
    await this.attemptLogin(username, password);

    // If the app was still loading, it can wipe the fields and ignore the
    // click. Retry once: type again and submit with Enter.
    if (!(await this.hasLeftLoginPage(10_000))) {
      await this.fillCredentials(username, password);
      await this.passwordInput.press('Enter');
    }
    await expect(this.page, 'Login should leave the /auth page').not.toHaveURL(/\/auth/, { timeout: 20_000 });
  }

  /** Types the credentials and clicks Login, without expecting success. */
  async attemptLogin(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.loginButton.click();
  }

  /** A rejected login keeps the user on the login page. */
  async assertLoginRejected(): Promise<void> {
    expect(await this.hasLeftLoginPage(10_000), 'Login should be refused').toBe(false);
    await expect(this.page).toHaveURL(/\/auth/);
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  private async fillCredentials(username: string, password: string): Promise<void> {
    await expect(this.usernameInput).toBeEditable();
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await expect(this.usernameInput).toHaveValue(username);
    await expect(this.passwordInput).toHaveValue(password);
  }

  /** After logout the user lands back on this page. */
  async assertLoggedOut(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth/);
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  private async hasLeftLoginPage(timeoutMs: number): Promise<boolean> {
    try {
      await this.page.waitForURL((url) => !url.pathname.startsWith('/auth'), { timeout: timeoutMs });
      return true;
    } catch {
      return false;
    }
  }
}
