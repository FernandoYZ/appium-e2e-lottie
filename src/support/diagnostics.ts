import { driver } from "@wdio/globals";
import * as allure from "allure-js-commons";

/**
 * Discards the device log collected so far, so a failure only attaches what its own test logged.
 * Appium returns logcat lines since the previous read.
 */
export async function startDiagnostics(): Promise<void> {
  await driver.getLogs("logcat");
}

/** Attaches the screen's view hierarchy and the test's logcat lines to the failed test in Allure. */
export async function attachFailureDiagnostics(): Promise<void> {
  await allure.attachment("Page source", await driver.getPageSource(), "application/xml");
  const entries = (await driver.getLogs("logcat")) as { message?: string }[];
  const logcat = entries.map((entry) => entry.message ?? "").join("\n");
  await allure.attachment("Logcat", logcat, "text/plain");
}
