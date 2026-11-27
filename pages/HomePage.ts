import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Public site: https://bookr.co/customers */
export class HomePage extends BasePage {
  readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    // Shown only on desktop-width windows.
    this.signInLink = page.getByRole('link', { name: 'Sign in', exact: true });
  }

  async open(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async assertLoaded(expectedTitle: string): Promise<void> {
    await expect(this.page).toHaveURL(/bookr\.co\/customers/);
    await expect(this.page).toHaveTitle(new RegExp(expectedTitle));
    await expect(this.signInLink).toBeVisible();
  }

  async clickSignIn(): Promise<void> {
    await this.signInLink.click();
  }
}
