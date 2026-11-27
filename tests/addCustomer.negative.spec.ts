import { test, loginAsVendor } from '../fixtures/pages';
import { buildUniqueCustomer } from '../utils/testData';
import { NewCustomerForm } from '../pages/NewCustomerForm';

test.describe('Bookr vendor - add customer (negative)', () => {
  let form: NewCustomerForm;

  test.beforeEach(async ({ homePage, loginPage, dashboard, customersPage }) => {
    await loginAsVendor({ homePage, loginPage, dashboard });
    await dashboard.openCustomers();
    await customersPage.assertLoaded();
    form = await customersPage.openNewCustomerForm();
  });

  test('does not create a customer when every field is empty', async () => {
    await form.submitExpectingRejection();
  });

  test('does not create a customer without a first name', async () => {
    await form.fill({ ...buildUniqueCustomer(), firstName: '' });
    await form.submitExpectingRejection();
  });

  test('does not create a customer with a too-short mobile number', async () => {
    await form.fill({ ...buildUniqueCustomer(), mobile: '3312' });
    await form.submitExpectingRejection();
  });
});
