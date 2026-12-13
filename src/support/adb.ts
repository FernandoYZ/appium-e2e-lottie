import { execFileSync } from "node:child_process";
import { join } from "node:path";

/** adb's path and the arguments that point it at the test device (ANDROID_UDID when set). */
function command(args: string[]): [string, string[]] {
  const sdk = process.env.ANDROID_HOME;
  const executable = sdk ? join(sdk, "platform-tools", "adb") : "adb";
  const device = process.env.ANDROID_UDID ? ["-s", process.env.ANDROID_UDID] : [];
  return [executable, [...device, ...args]];
}

/** Runs adb against the test device and returns its output as text. */
export function adb(...args: string[]): string {
  const [executable, fullArgs] = command(args);
  return execFileSync(executable, fullArgs, { encoding: "utf8" });
}

/** Same as {@link adb}, for commands whose output is binary, such as `exec-out cat`. */
export function adbBytes(...args: string[]): Buffer {
  const [executable, fullArgs] = command(args);
  return execFileSync(executable, fullArgs);
}
