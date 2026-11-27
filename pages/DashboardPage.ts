import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * The logged-in vendor app: side menu, top bar with the "Bookr" account
 * menu, and the popups that appear right after login.
 */
export class DashboardPage extends BasePage {
  readonly sideMenu: Locator;
  readonly customersMenuItem: Locator;
  readonly accountMenuButton: Locator;
  readonly logoutMenuItem: Locator;

  /** "New ways to grow" popup: a stack of cards, each with an X. */
  readonly growPopupTitle: Locator;
  readonly growPopupCloseButton: Locator;

  /** "Not now" on the "Enable Notifications" banner at the top right. */
  readonly notificationsNotNowButton: Locator;

  /** Optional "are you sure?" after clicking Logout. */
  readonly logoutConfirmButton: Locator;

  constructor(page: Page) {
    super(page);

    // Menu buttons start with an emoji, e.g. "👥 Customers" and "👤 Bookr".
    this.sideMenu = page.getByRole('complementary');
    this.customersMenuItem = this.sideMenu.getByRole('button', { name: /^\W*Customers$/ });
    this.accountMenuButton = page.getByRole('button', { name: /^\W*Bookr$/ });
    this.logoutMenuItem = page
      .getByRole('menuitem', { name: /^\W*log ?out$/i })
      .or(page.getByText(/^log ?out$/i))
      .first();

    this.growPopupTitle = page.getByText(/^new ways to grow$/i);
    // The X has no label; it's the first button after the popup title.
    this.growPopupCloseButton = this.growPopupTitle.locator('xpath=following::button[1]');

    this.notificationsNotNowButton = page
      .locator('div', { has: page.getByRole('heading', { name: 'Enable Notifications' }) })
      .getByRole('button', { name: 'Not now', exact: true })
      .first();

    this.logoutConfirmButton = page.getByRole('dialog').getByRole('button', { name: /log ?out|yes|confirm/i });
  }

  /**
   * Clicks X on every "New ways to grow" card until the popup is gone.
   * Each X closes one card and the next one appears.
   */
  async closeGrowPopup(waitForItMs = 8_000, maxCards = 10): Promise<void> {
    if (!(await this.isShownWithin(this.growPopupTitle, waitForItMs))) return;

    for (let card = 0; card < maxCards && (await this.growPopupTitle.isVisible()); card++) {
      await this.growPopupCloseButton.click();
      // Give the popup time to close or the next card time to slide in.
      await this.growPopupTitle.waitFor({ state: 'hidden', timeout: 2_000 }).catch(() => {});
    }
    await expect(this.growPopupTitle, '"New ways to grow" popup should be closed').toBeHidden();
  }

  /** Clicks "Not now" on the notifications banner (it covers the Bookr menu). */
  async dismissNotificationsBanner(waitForItMs = 3_000): Promise<void> {
    if (!(await this.isShownWithin(this.notificationsNotNowButton, waitForItMs))) return;

    await this.notificationsNotNowButton.click();
    await expect(this.notificationsNotNowButton).toBeHidden();
  }

  /** Closes everything that pops up over the app after login. */
  async closeLoginPopups(waitForItMs = 8_000): Promise<void> {
    await this.closeGrowPopup(waitForItMs);
    await this.dismissNotificationsBanner(Math.min(waitForItMs, 3_000));
  }

  async assertLoggedIn(businessName: string): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth/);
    await expect(this.page.getByRole('heading', { name: businessName, level: 6 })).toBeVisible();
    await expect(this.sideMenu).toBeVisible();
    await expect(this.customersMenuItem).toBeVisible();
    await expect(this.accountMenuButton).toBeVisible();
  }

  async openCustomers(): Promise<void> {
    await this.customersMenuItem.click();
  }

  /** Opens the "Bookr" account menu (top right) and clicks Logout. */
  async logout(): Promise<void> {
    await this.accountMenuButton.click();
    await expect(this.logoutMenuItem, 'Logout should be in the Bookr menu').toBeVisible();
    await this.logoutMenuItem.click();

    if (await this.isShownWithin(this.logoutConfirmButton, 2_000)) {
      await this.logoutConfirmButton.click();
    }
  }
}
