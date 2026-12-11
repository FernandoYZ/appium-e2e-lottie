import { driver } from "@wdio/globals";
import { LOTTIE_PACKAGE } from "../data/lottie";

/**
 * Clears Lottie's data and opens it again, so every test starts at the welcome screen
 * and never depends on what an earlier test saved.
 */
export async function resetApp(): Promise<void> {
  await driver.terminateApp(LOTTIE_PACKAGE);
  await driver.execute("mobile: clearApp", { appId: LOTTIE_PACKAGE });
  await driver.activateApp(LOTTIE_PACKAGE);
}

/** The device's date as "YYYY-MM-DD": Lottie's "today" is the phone's, not the computer's. */
export async function deviceToday(): Promise<string> {
  const date = await driver.execute("mobile: getDeviceTime", { format: "YYYY-MM-DD" });
  return String(date).trim();
}

/** An ISO date the way Lottie titles a day that is not today: "8 de diciembre de 2026". */
export function longDate(isoDate: string): string {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T12:00:00Z`),
  );
}

/** Whether an ISO date falls on a Monday, the first day of Home's week strip. */
export function isMonday(isoDate: string): boolean {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay() === 1;
}

/** A day of the month before an ISO date's month ("2026-12-05", 10 → "2026-11-10"). */
export function dayOfPreviousMonth(isoDate: string, day: number): string {
  const [year, month] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 2, day)).toISOString().slice(0, 10);
}

/** Adds days to an ISO date ("2026-12-05", -4 → "2026-12-01"). */
export function plusDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Android 13 (API 33) added the runtime permission for notifications. */
const NOTIFICATION_PERMISSION_API = 33;

/**
 * Grants Lottie the notification permission. Adding a contraceptive turns its reminder on, which asks
 * for it on Android 13+; granting it first keeps the system dialog out of the way.
 */
export async function grantNotifications(): Promise<void> {
  const { apiVersion } = (await driver.execute("mobile: deviceInfo")) as { apiVersion: string };
  if (Number(apiVersion) < NOTIFICATION_PERMISSION_API) return;
  await driver.execute("mobile: changePermissions", {
    permissions: "android.permission.POST_NOTIFICATIONS",
    appPackage: LOTTIE_PACKAGE,
    action: "grant",
  });
}
