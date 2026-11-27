import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Customer } from '../utils/testData';

/**
 * The "New Customer" dialog opened from the Customers page.
 *
 * Note: the phone field only updates the form's data on real key presses.
 * `fill()` shows the number on screen but the form still sends "0",
 * so the number is typed key by key with `pressSequentially()`.
 */
export class NewCustomerForm extends BasePage {
  readonly dialog: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly phoneInput: Locator;
  /** Flag + dial code (e.g. "🇰🇼 +965") just before the phone input. Not a button. */
  readonly countryPicker: Locator;
  readonly countrySearchBox: Locator;
  readonly genderSelect: Locator;
  readonly createButton: Locator;

  constructor(page: Page) {
    super(page);
    this.dialog = page.getByRole('dialog', { name: 'New Customer' });
    this.firstNameInput = this.inputAfterLabel('First Name', this.dialog);
    this.lastNameInput = this.inputAfterLabel('Last Name', this.dialog);
    this.phoneInput = this.dialog.getByPlaceholder('Enter Phone Number...');
    this.countryPicker = this.phoneInput.locator('xpath=preceding-sibling::*[1]');
    this.countrySearchBox = page.getByRole('combobox', { name: 'Type to search..' });
    this.genderSelect = this.dialog.getByRole('combobox'); // the only <select> in the form
    this.createButton = this.dialog.getByRole('button', { name: 'Create', exact: true });
  }

  async assertOpen(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.createButton).toBeVisible();
  }

  async fill(customer: Customer): Promise<void> {
    await this.firstNameInput.fill(customer.firstName);
    await this.lastNameInput.fill(customer.lastName);
    // Country first: changing it can clear an already typed number.
    await this.selectCountry(customer.country, customer.dialCode);
    await this.typePhoneNumber(customer.mobile);
    await this.genderSelect.selectOption({ label: customer.gender });

    await expect(this.firstNameInput).toHaveValue(customer.firstName);
    await expect(this.lastNameInput).toHaveValue(customer.lastName);
    await expect(this.countryPicker).toContainText(customer.dialCode);
    await expect(this.phoneInput).toHaveValue(customer.mobile);
    await expect(this.genderSelect.locator('option:checked')).toHaveText(customer.gender);
  }

  /**
   * Clicks Create and checks the request the server actually received,
   * then checks the dialog closed.
   */
  async submit(customer: Customer): Promise<void> {
    const createRequest = this.waitForCreateRequest(20_000);
    await this.createButton.click();
    const response = await createRequest;
    expect(response, 'Create should send a request to the server').not.toBeNull();
    if (!response) return;

    const sent = response.request().postDataJSON();
    expect(sent.first_name, 'first name sent').toBe(customer.firstName);
    expect(sent.last_name, 'last name sent').toBe(customer.lastName);
    expect(sent.country, 'country sent').toBe(customer.countryCode);
    expect(sent.mobile, 'mobile sent').toBe(customer.mobile);
    expect(response.ok(), `Create failed: HTTP ${response.status()} ${await response.text()}`).toBe(true);

    await expect(this.dialog, 'New Customer form should close after Create').toBeHidden();
  }

  /**
   * Clicks Create and checks NO customer was created: either the form
   * blocked it (no request sent) or the server refused it (error status).
   * The form must stay open either way.
   */
  async submitExpectingRejection(): Promise<void> {
    const createRequest = this.waitForCreateRequest(8_000);
    await this.createButton.click();
    const response = await createRequest;

    if (response) {
      expect(response.ok(), `Server should refuse this customer, got HTTP ${response.status()}`).toBe(false);
    }
    await expect(this.dialog, 'New Customer form should stay open').toBeVisible();
  }

  /** The POST that creates a customer, or null if none is sent in time. */
  private waitForCreateRequest(timeoutMs: number) {
    return this.page
      .waitForResponse(
        (res) => res.request().method() === 'POST' && /\/vendor\/customers\/?$/.test(new URL(res.url()).pathname),
        { timeout: timeoutMs },
      )
      .catch(() => null);
  }

  private async selectCountry(country: string, dialCode: string): Promise<void> {
    if ((await this.countryPicker.innerText()).includes(dialCode)) return;

    await this.countryPicker.click();
    await this.countrySearchBox.pressSequentially(country, { delay: 50 });
    // Exact role + name, so text like "Bahrain" in the table behind never matches.
    await this.page.getByRole('option', { name: country, exact: true }).click();

    await expect(this.countrySearchBox).toBeHidden();
    await expect(this.countryPicker).toContainText(dialCode);
  }

  private async typePhoneNumber(mobile: string): Promise<void> {
    await this.phoneInput.clear();
    await this.phoneInput.pressSequentially(mobile, { delay: 80 });
    await this.phoneInput.blur();
  }
}
