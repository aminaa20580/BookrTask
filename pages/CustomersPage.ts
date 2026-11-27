import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { NewCustomerForm } from './NewCustomerForm';
import { Customer } from '../utils/testData';

/** Customers list in the vendor app. */
export class CustomersPage extends BasePage {
  readonly addNewButton: Locator;
  readonly searchInput: Locator;
  readonly newCustomerForm: NewCustomerForm;

  constructor(page: Page) {
    super(page);
    this.addNewButton = page.getByRole('button', { name: 'ADD NEW', exact: true });
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.newCustomerForm = new NewCustomerForm(page);
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/customer|client/i);
    await expect(this.addNewButton).toBeVisible();
    await expect(this.searchInput).toBeVisible();
    for (const column of ['First Name', 'Last Name', 'Mobile']) {
      await expect(this.page.getByRole('columnheader', { name: column, exact: true })).toBeVisible();
    }
  }

  async openNewCustomerForm(): Promise<NewCustomerForm> {
    await this.addNewButton.click();
    await this.newCustomerForm.assertOpen();
    return this.newCustomerForm;
  }

  async addCustomer(customer: Customer): Promise<void> {
    const form = await this.openNewCustomerForm();
    await form.fill(customer);
    await form.submit(customer);
  }

  /**
   * Searches by the customer's mobile number (unique per run) and checks
   * the row shows their name and full number, e.g. "+97333123456".
   */
  async assertCustomerInList(customer: Customer): Promise<void> {
    await this.search(customer.mobile);

    const row = this.page
      .getByRole('row')
      .filter({ hasText: customer.firstName })
      .filter({ hasText: customer.lastName });
    await expect(row, `${customer.firstName} ${customer.lastName} should be in the list`).toBeVisible();
    await expect(row).toContainText(`${customer.dialCode}${customer.mobile}`);
  }

  /** Like the phone field, the search box only reacts to real key presses. */
  private async search(text: string): Promise<void> {
    const results = this.page
      .waitForResponse((res) => res.url().includes('/vendor/customers?') && res.url().includes(text), {
        timeout: 15_000,
      })
      .catch(() => null); // the row check below is the real assertion
    await this.searchInput.clear();
    await this.searchInput.pressSequentially(text, { delay: 60 });
    await this.searchInput.press('Enter');
    await results;
  }
}
