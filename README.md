# Playwright iOS Real Device - Dollar General

Playwright test running on a real iPhone 16 (iOS 18) via LambdaTest.

## What the test does
1. Opens `https://stage.dollargeneral.com`
2. Dismisses the cookie consent banner
3. Clicks the search icon
4. Searches for **coke**
5. Verifies the search results page loads

## Prerequisites
- Node.js >= 14
- A LambdaTest account with Real Device access

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

3. Fill in your LambdaTest credentials in `.env`:
   ```
   LT_USERNAME=your_lambdatest_username
   LT_ACCESS_KEY=your_lambdatest_access_key
   ```

## Run the test

```bash
npm test
```

## Notes
- Uses **Playwright 1.53.0** — required for iOS real device support on LambdaTest
- `keyboard.press('Enter')` is not supported on real iOS via CDP; the search submit button is clicked instead
