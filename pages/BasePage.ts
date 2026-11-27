import { Locator, Page } from '@playwright/test';

/** Shared helpers for all page objects. */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /**
   * Waits up to `timeoutMs` for an element that may or may not appear
   * (popups, banners). Returns true if it showed up, false otherwise.
   */
  protected async isShownWithin(locator: Locator, timeoutMs: number): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: timeoutMs });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Bookr's labels aren't linked to their inputs (no `for` attribute),
   * so find the first input that follows the label text.
   */
  protected inputAfterLabel(label: string, scope: Page | Locator = this.page): Locator {
    return scope.locator(`xpath=.//*[normalize-space(text())="${label}"]/following::input[1]`);
  }
}
