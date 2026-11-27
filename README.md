# Bookr E2E Test Automation

End-to-end UI test automation for the **Bookr vendor web app** ([bookr.co](https://bookr.co/customers)
and [vendor.bookr.co](https://vendor.bookr.co)), built with **Playwright** and **TypeScript**
using the **Page Object Model (POM)** and an **external JSON test data file**.

## Tech stack

| Tool | Used for |
| --- | --- |
| [Playwright Test](https://playwright.dev) | Browser automation, test runner, assertions, HTML report |
| TypeScript | Typed page objects and tests |
| Page Object Model | One class per page or dialog; tests only call page methods |
| JSON test data | URLs, customer template and expected texts in `test-data/testData.json` |
| `.env` file | Login kept outside the code and out of git |
| GitHub Actions | Runs the tests automatically on every push |

## Test scenarios

### Main scenario: add a new customer

`tests/addCustomer.spec.ts`

| # | Step | Assertions |
| --- | --- | --- |
| 1 | Open `bookr.co/customers` | URL and page title are correct; **Sign in** link is visible |
| 2 | Click **Sign in** | Lands on `vendor.bookr.co/auth`; heading, Username, Password and Login button are shown |
| 3 | Log in with valid credentials | Typed values are correct; page leaves `/auth` |
| 4 | Close the popups shown after login | "New ways to grow" cards and "Enable Notifications" banner are closed |
| 5 | Check the dashboard | Business name "Bookr Demo", side menu, Customers item and Bookr menu are visible |
| 6 | Open **Customers** | **ADD NEW**, Search and the First Name / Last Name / Mobile columns are visible |
| 7 | Fill the **New Customer** form | Name, Bahrain flag **+973**, 8-digit mobile starting with **33**, gender Male are all set |
| 8 | Click **Create** | The request sent to the server has the right name, `country: "BH"` and mobile; the server answers with success; the form closes |
| 9 | Search the list by mobile | A row shows the new customer's name and full number `+97333xxxxxx` |
| 10 | Open the **Bookr** menu, then **Logout** | Back on the login page with the Login button visible |

### Negative scenarios

| Spec | Test | Expected result |
| --- | --- | --- |
| `login.negative.spec.ts` | Wrong password | Login is refused; user stays on the login page |
| | Empty username and password | Login is refused |
| `addCustomer.negative.spec.ts` | Create with every field empty | No customer is created; the form stays open |
| | Create without a first name | No customer is created; the form stays open |
| | Create with a too-short mobile (`3312`) | No customer is created; the form stays open |

"No customer is created" means the form didn't send the request, or the server refused it.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 22 or newer
- Git

### Install

```powershell
git clone https://github.com/aminaa20580/BookrTask..git BookrTask
cd BookrTask
npm install
npx playwright install chromium
```

### Add the login

The login is read from a local `.env` file, which git ignores so it's never uploaded.

```powershell
Copy-Item .env.example .env
```

Then open `.env` and fill in the Bookr vendor username and password:

```
BOOKR_USERNAME=your-username
BOOKR_PASSWORD=your-password
```

## Running the tests

| Command | What it does |
| --- | --- |
| `npm test` | Runs all tests headless |
| `npm run test:headed` | Runs all tests in a visible, maximized browser |
| `npm run test:ui` | Opens Playwright's UI mode to run and debug tests step by step |
| `npm run report` | Opens the HTML report of the last run |
| `npx playwright test tests/addCustomer.spec.ts` | Runs only the main scenario |
| `npx playwright test --grep negative` | Runs only the negative tests |

## Test data

All test data lives in [`test-data/testData.json`](test-data/testData.json):

```json
{
  "urls": { "home": "https://bookr.co/customers" },
  "newCustomer": {
    "firstName": "Auto",
    "lastName": "Tester",
    "gender": "Male",
    "country": "Bahrain",
    "countryCode": "BH",
    "dialCode": "+973",
    "mobilePrefix": "33",
    "mobileLength": 8
  },
  "expected": { "homeTitle": "Bookr", "businessName": "Bookr Demo" }
}
```

To keep every run independent, `utils/testData.ts` builds a **unique customer** for each run:
the mobile is the prefix plus digits from the current time (for example `33118600`), and the
same digits are added to the last name (`Tester118600`).

## Project structure

```
├── .github/workflows/playwright.yml   # GitHub Actions pipeline
├── fixtures/
│   └── pages.ts                       # test() with page objects + shared login steps
├── pages/                             # Page Object Model
│   ├── BasePage.ts                    # shared helpers
│   ├── HomePage.ts                    # bookr.co/customers + Sign in link
│   ├── LoginPage.ts                   # vendor login page
│   ├── DashboardPage.ts               # side menu, login popups, Bookr menu + Logout
│   ├── CustomersPage.ts               # customers list, search, ADD NEW
│   └── NewCustomerForm.ts             # New Customer dialog
├── test-data/
│   └── testData.json                  # external test data
├── tests/
│   ├── addCustomer.spec.ts            # main scenario
│   ├── addCustomer.negative.spec.ts   # add customer negative cases
│   └── login.negative.spec.ts         # login negative cases
├── utils/
│   └── testData.ts                    # loads data and login, builds a unique customer
├── .env.example                       # login template (copy to .env)
└── playwright.config.ts               # Playwright settings
```

## Reports and debugging

- After each run, an **HTML report** is written to `playwright-report/`. Open it with `npm run report`.
- When a test fails, its **screenshot, video and trace** are saved in `test-results/`.
  Open a trace to replay the test step by step:

  ```powershell
  npx playwright show-trace test-results/<test-folder>/trace.zip
  ```

## CI with GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs on every push and pull request to `main`,
and on demand from the **Actions** tab (**Run workflow**).

Before the first run, add two repository secrets in
**Settings > Secrets and variables > Actions**:

| Secret | Value |
| --- | --- |
| `BOOKR_USERNAME` | Bookr vendor username |
| `BOOKR_PASSWORD` | Bookr vendor password |

Each run attaches the HTML report as the `playwright-report` artifact. When a test fails it also
attaches `test-results` with screenshots, videos and traces.

## Design notes

- **Page Object Model:** tests read like the scenario; all selectors and page behavior live in
  `pages/`. The New Customer dialog has its own class (`NewCustomerForm`) to keep `CustomersPage` small.
- **User-facing locators:** elements are found by role, label and visible text
  (for example `getByRole('button', { name: 'ADD NEW' })`), not by CSS classes that change between builds.
- **Real key presses where needed:** the phone and search fields only react to real typing,
  so they use `pressSequentially()`. `fill()` would show the value on screen, but the app would ignore it.
- **Server-side check:** the Create step checks the request the server received, not only the screen.
- **One worker:** tests run one at a time because they share the same Bookr account.
- **Popups:** the "New ways to grow" popup is a stack of cards; the test clicks X until all are closed.

## Notes

- Tests run against the **live Bookr site**. Each run of the main scenario creates a real customer
  in the `bookrdemo` account.
- The login is never stored in the code or in git: locally it lives in `.env`, and on CI in GitHub Secrets.
