# Bookr E2E test

Playwright + TypeScript test using the Page Object Model (POM) and an external JSON data file.

**Scenario:** open bookr.co, then Sign in, then log in, then close the login popups, then Customers,
then add a new customer (Bahrain +973, 8-digit number starting with 33), then find them in the list,
then open the Bookr menu and Logout.

## Setup

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env   # then put the Bookr login in .env
```

The login is read from `BOOKR_USERNAME` and `BOOKR_PASSWORD` in `.env`.
`.env` is ignored by git, so it's never uploaded.

## Run

```powershell
npm run test:headed   # watch it in a maximized browser
npm test              # headless
npm run report        # open the last HTML report
```

## Structure

| Path | What it holds |
| --- | --- |
| `test-data/testData.json` | URLs, new customer template, expected texts |
| `.env` (not committed) | Bookr login; copy from `.env.example` |
| `utils/testData.ts` | Loads the JSON and the login; builds a unique customer per run |
| `pages/BasePage.ts` | Shared helpers |
| `pages/HomePage.ts` | bookr.co/customers + Sign in link |
| `pages/LoginPage.ts` | vendor.bookr.co/auth |
| `pages/DashboardPage.ts` | Side menu, login popups, Bookr menu + Logout |
| `pages/CustomersPage.ts` | Customers list, search, Add New |
| `pages/NewCustomerForm.ts` | New Customer dialog (name, country flag, phone, gender) |
| `tests/addCustomer.spec.ts` | The end-to-end scenario |

## Notes

- Each run creates a real customer in the `bookrdemo` account.
- The phone and search fields only react to real key presses, so they're typed
  with `pressSequentially()`; `fill()` would show the value but the app would ignore it.
- On failure, the screenshot, video and trace are saved in `test-results/`.
