import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { LOTTIE_PACKAGE } from "./src/data/lottie";
import { attachFailureDiagnostics, startDiagnostics } from "./src/support/diagnostics";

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
      // CI's emulator starts in English, and the system date picker follows the phone's language.
      ...(process.env.CI ? { "appium:language": "es", "appium:locale": "ES" } : {}),
      // The session installs the APK if needed and clears its data; resetApp() clears it again before each test.
      "appium:noReset": false,
      // Always install the APK under test: a local build keeps the release's versionCode, and
      // Appium would otherwise keep the copy already on the phone and test stale code.
      "appium:enforceAppInstall": true,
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
  beforeTest: async () => {
    await startDiagnostics().catch((error) => console.warn("Could not reset the device log:", error));
  },
  afterTest: async (_test, _context, { passed }) => {
    if (passed) return;
    await browser.takeScreenshot();
    // A diagnostics error must not hide the test's own failure.
    await attachFailureDiagnostics().catch((error) => console.warn("Could not attach diagnostics:", error));
  },
};
