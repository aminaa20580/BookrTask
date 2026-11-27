# Bookr Test Automation

Automated end-to-end tests for the [Bookr](https://bookr.co/customers) vendor website.

Built with **Playwright** and **TypeScript**, using the **Page Object Model** and a **JSON test data file**.

---

## What is tested

**Main test:** add a new customer

1. Open the Bookr website
2. Click **Sign in** and log in
3. Close the popups that appear after login
4. Open **Customers**
5. Add a new customer from Bahrain (+973) with a mobile number starting with 33
6. Check the customer appears in the list
7. Log out

**Negative tests:** things that should *not* work

- Logging in with a wrong password
- Logging in with empty fields
- Creating a customer with an empty form
- Creating a customer without a first name
- Creating a customer with a mobile number that's too short

Every step has assertions that check the page, and the add-customer step also checks what was sent to the server.

---

## How to run

**1. Install**

```bash
npm install
npx playwright install chromium
```

**2. Add the login**

Copy `.env.example` to a new file named `.env` and fill in the Bookr username and password:

```
BOOKR_USERNAME=your-username
BOOKR_PASSWORD=your-password
```

`.env` is never uploaded to GitHub.

**3. Run the tests**

| Command | What it does |
| --- | --- |
| `npm test` | Run all tests |
| `npm run test:headed` | Run all tests and watch the browser |
| `npm run report` | Open the test report |

---

## Project folders

| Folder | What's inside |
| --- | --- |
| `tests/` | The test files |
| `pages/` | Page objects: one file per page of the website |
| `test-data/` | `testData.json` with the test data |
| `fixtures/` | Shared setup used by all tests |
| `utils/` | Helpers that load the data and login |

---

## Running on GitHub

The tests run automatically on GitHub every time code is pushed.

To make this work, add the login once in **Settings > Secrets and variables > Actions**:

- `BOOKR_USERNAME`
- `BOOKR_PASSWORD`

You can also start a run by hand from the **Actions** tab.

---

## Good to know

- The tests use the **live** Bookr website, so each run adds a real test customer.
- If a test fails, a screenshot and video are saved in `test-results/`.
