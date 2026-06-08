require('dotenv').config();
const { webkit } = require("playwright");
const { expect } = require("expect");

(async () => {
  console.log('Starting Playwright iOS Real Device test - Dollar General...');
  console.log('Device: iPhone 16 (iOS 18)');

  const capabilities = {
    "LT:Options": {
      "platformName": "ios",
      "deviceName": "iPhone 16",
      "platformVersion": "18",
      "isRealMobile": true,
      "build": "Playwright iOS DG Build",
      "name": "Playwright iOS Dollar General test",
      "user": process.env.LT_USERNAME,
      "accessKey": process.env.LT_ACCESS_KEY,
      "network": true,
      "video": true,
      "console": true,
      "projectName": "New UI",
    },
  };

  console.log('Connecting to LambdaTest iOS cloud...');
  console.log('Username:', process.env.LT_USERNAME);
  console.log('Platform: iOS 18, Device: iPhone 16');

  let browser = await webkit.connect(
    `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(
      JSON.stringify(capabilities)
    )}`,
  );

  console.log('Connected to iOS device successfully!');

  let context = await browser.newContext({
    hasTouch: true,
    isMobile: true
  });

  let page = await context.newPage();

  console.log('Navigating to Dollar General...');
  await page.goto('https://stage.dollargeneral.com', { timeout: 90000, waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  try {
    await page.evaluate(() => window.scrollTo(0, 0));
  } catch (_) {}
  await page.waitForTimeout(1000);

  try {
    // Cookie banner X button: class="cc-btn cc-allow", aria-label="allow cookies", text="X"
    console.log('Looking for cookie banner X button...');
    const cookieX = page.locator('button.cc-allow');
    await cookieX.waitFor({ state: 'visible', timeout: 8000 });
    console.log('Cookie banner found, clicking X...');
    await cookieX.click();
    await page.waitForTimeout(1000);
    console.log('Cookie banner dismissed!');
  } catch (e) {
    console.log('Cookie banner not found or already dismissed, continuing...');
  }

  try {
    // Search open button: class="global-header__search__open-button"
    console.log('Looking for search icon (open button)...');
    const searchOpenBtn = page.locator('button.global-header__search__open-button');
    await searchOpenBtn.waitFor({ state: 'visible', timeout: 10000 });
    console.log('Search icon found, clicking...');
    await searchOpenBtn.click();
    await page.waitForTimeout(1500);

    // Search input: id="global-header__search-field", name="q"
    console.log('Looking for search input...');
    const searchInput = page.locator('input#global-header__search-field');
    await searchInput.waitFor({ state: 'visible', timeout: 10000 });
    console.log('Search input visible, typing "coke"...');
    await searchInput.fill('coke');

    // keyboard.press('Enter') is not supported on real iOS via CDP — click submit button instead
    console.log('Clicking search submit button...');
    await page.locator('button.global-header__search-submit-button').click();

    console.log('Waiting for search results...');
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await page.waitForTimeout(3000);

    const currentUrl = page.url();
    console.log('Current URL after search:', currentUrl);

    // Search results URL contains 'coke'
    expect(currentUrl.toLowerCase()).toContain('coke');

    console.log('iOS Dollar General Test PASSED!');

    await page.evaluate(
      _ => {},
      `lambdatest_action: ${JSON.stringify({
        action: "setTestStatus",
        arguments: {
          status: "passed",
          remark: "Dollar General: cookie dismissed, searched for coke successfully"
        },
      })}`
    );

    console.log('Marked test as PASSED in LambdaTest dashboard');
    await teardown(page, context, browser);

  } catch (e) {
    console.log('iOS Dollar General Test FAILED!');
    console.log('Error:', e.message);

    await page.evaluate(
      _ => {},
      `lambdatest_action: ${JSON.stringify({
        action: "setTestStatus",
        arguments: {
          status: "failed",
          remark: e.message
        }
      })}`
    );

    console.log('Marked test as FAILED in LambdaTest dashboard');
    await teardown(page, context, browser);
    throw e;
  }

})().catch(err => {
  console.error('Unexpected error occurred in iOS Dollar General test:');
  console.error(err);
  process.exit(1);
});

async function teardown(page, context, browser) {
  console.log('Cleaning up iOS test resources...');
  try {
    await Promise.race([page.close(), new Promise(r => setTimeout(r, 10000))]);
    await Promise.race([context.close(), new Promise(r => setTimeout(r, 10000))]);
    await Promise.race([browser.close(), new Promise(r => setTimeout(r, 15000))]);
    console.log('iOS Dollar General test completed and resources cleaned up!');
  } catch (error) {
    console.log('Cleanup completed with warnings:', error.message);
  }
  process.exit(0);
}
