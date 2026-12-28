import { driver } from "@wdio/globals";
import { LOTTIE_PACKAGE } from "../data/lottie";
import { adb } from "./adb";

/**
 * Clears Lottie's data and opens it again, so every test starts at the welcome screen
 * and never depends on what an earlier test saved.
 */
export async function resetApp(): Promise<void> {
  await driver.terminateApp(LOTTIE_PACKAGE);
  await driver.execute("mobile: clearApp", { appId: LOTTIE_PACKAGE });
  // CI's emulator is in English, and the date picker follows the language. Only Lottie changes to Spanish:
  // changing the whole emulator left it covered by a hung launcher or a black screen in some runs.
  // Clearing the app's data also clears this setting.
  if (process.env.CI) adb("shell", "cmd", "locale", "set-app-locales", LOTTIE_PACKAGE, "--locales", "es-ES");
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

/** The first and the last time zone to change day: at any moment, at least one of them is not on a Monday. */
const DAY_EDGE_TIME_ZONES = ["Pacific/Kiritimati", "Pacific/Pago_Pago"];

/**
 * Moves the device to a time zone where it is not Monday, for tests that need a past day in Home's week
 * strip. Returns the function that puts the time zone back; on any other day nothing changes.
 */
export async function leaveMonday(): Promise<() => void> {
  if (!isMonday(await deviceToday())) return () => {};
  const original = adb("shell", "getprop", "persist.sys.timezone").trim();
  const setTimeZone = (zone: string) => adb("shell", "cmd", "alarm", "set-timezone", zone);
  for (const zone of DAY_EDGE_TIME_ZONES) {
    setTimeZone(zone);
    if (!isMonday(await deviceToday())) return () => void setTimeZone(original);
  }
  setTimeZone(original);
  throw new Error("The device is still on a Monday: it did not take the new time zone.");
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
