import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { LOTTIE_PACKAGE } from "./src/data/lottie";

if (existsSync(".env")) process.loadEnvFile(".env");

const apk = resolve(process.env.LOTTIE_APK || "local/lottie.apk");
if (!existsSync(apk)) {
  throw new Error(`No APK at ${apk}. Run "pnpm apk" to download the Lottie release.`);
}

export const config: WebdriverIO.Config = {
  runner: "local",
  specs: ["./tests/**/*.spec.ts"],
  // One phone or emulator: the specs run one after another.
  maxInstances: 1,
  capabilities: [
    {
      platformName: "Android",
      "appium:automationName": "UiAutomator2",
      "appium:app": apk,
      "appium:appPackage": LOTTIE_PACKAGE,
      "appium:appActivity": ".MainActivity",
      ...(process.env.ANDROID_UDID ? { "appium:udid": process.env.ANDROID_UDID } : {}),
      // The session installs the APK if needed and clears its data; resetApp() clears it again before each test.
      "appium:noReset": false,
      "appium:autoGrantPermissions": true,
      "appium:newCommandTimeout": 120,
    },
  ],
  services: [["appium", { logPath: "./logs" }]],
  logLevel: "warn",
  waitforTimeout: 10_000,
  connectionRetryTimeout: 180_000,
  framework: "mocha",
  mochaOpts: { ui: "bdd", timeout: 180_000 },
  reporters: [
    "spec",
    [
      "allure",
      {
        outputDir: "allure-results",
        // The report reads as the numbered steps of each case, not as raw WebDriver commands.
        disableWebdriverStepsReporting: true,
        disableWebdriverScreenshotsReporting: false,
      },
    ],
  ],
  afterTest: async (_test, _context, { passed }) => {
    if (!passed) await browser.takeScreenshot();
  },
};
