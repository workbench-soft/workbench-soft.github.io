/** Appium settings for Mobile Safari. A busy hosted Mac can take minutes to boot a simulator or start the driver. */
export const capabilities = (udid: string) => ({
  platformName: 'iOS',
  browserName: 'Safari',
  'appium:automationName': 'XCUITest',
  'appium:udid': udid,
  'appium:simulatorStartupTimeout': 240_000,
  'appium:wdaLaunchTimeout': 240_000,
  'appium:usePreinstalledWDA': true,
  'appium:prebuiltWDAPath': process.env.WDA_APP,
  'appium:webviewConnectTimeout': 60_000,
  'appium:newCommandTimeout': 300,
  'appium:noReset': true,
});
