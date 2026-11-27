import data from '../test-data/testData.json';

/** Everything the test needs, loaded from test-data/testData.json. */
export const testData = data;

/**
 * Login comes from environment variables (the local .env file),
 * so it's never committed. See .env.example.
 */
export function getCredentials(): { username: string; password: string } {
  const username = process.env.BOOKR_USERNAME;
  const password = process.env.BOOKR_PASSWORD;
  if (!username || !password) {
    throw new Error('Set BOOKR_USERNAME and BOOKR_PASSWORD in a .env file (copy .env.example).');
  }
  return { username, password };
}

/** A customer ready to be entered in the New Customer form. */
export type Customer = {
  firstName: string;
  lastName: string;
  gender: string;
  country: string;
  countryCode: string;
  dialCode: string;
  mobile: string;
};

/**
 * Builds the customer from the JSON template, made unique per run so
 * repeated runs never clash with customers created before:
 *  - mobile:   prefix + digits from the current time, e.g. "33" + "118600" = "33118600"
 *  - lastName: "Tester" + the same digits, e.g. "Tester118600"
 */
export function buildUniqueCustomer(): Customer {
  const { mobilePrefix, mobileLength, ...template } = data.newCustomer;
  const uniqueDigits = Date.now().toString().slice(-(mobileLength - mobilePrefix.length));
  const mobile = mobilePrefix + uniqueDigits;

  if (!new RegExp(`^${mobilePrefix}\\d+$`).test(mobile) || mobile.length !== mobileLength) {
    throw new Error(`Mobile "${mobile}" should be ${mobileLength} digits starting with ${mobilePrefix}`);
  }

  return { ...template, lastName: template.lastName + uniqueDigits, mobile };
}
