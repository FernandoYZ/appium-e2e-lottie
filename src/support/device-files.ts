import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { adb, adbBytes } from "./adb";

/** Where tests leave the files they hand to the system picker. */
const DOWNLOADS = "/sdcard/Download";

/** Every file a test creates on the phone starts with this, so cleaning up never touches anything else. */
export const TEST_FILE_PREFIX = "lottie-e2e-";

/**
 * A `.lottie` file name no earlier run has used. The picker may still list a deleted file for a
 * while (or one file twice, once per storage that indexes it), so a reused name could open the
 * wrong entry.
 */
export function uniqueFileName(kind: string): string {
  return `${TEST_FILE_PREFIX}${kind}-${Date.now()}.lottie`;
}

/**
 * Path on the phone of a test file, found by name: the save picker opens in the last folder used.
 * `/sdcard/` keeps its slash: /sdcard is a symlink, and find does not enter it without one.
 */
function locate(fileName: string): string {
  const found = adb("shell", `find /sdcard/ -name '${fileName}' 2>/dev/null; true`).trim().split(/\r?\n/)[0];
  if (!found) throw new Error(`${fileName} is not on the phone`);
  return found;
}

/** Deletes every test file from the phone's shared storage. */
export function removeTestFiles(): void {
  adb("shell", `find /sdcard/ -name '${TEST_FILE_PREFIX}*' -type f -delete 2>/dev/null; true`);
}

/** Puts a file in the phone's Downloads, where the system picker finds it by name. */
export function pushFile(fileName: string, content: Buffer | string): void {
  const folder = mkdtempSync(join(tmpdir(), TEST_FILE_PREFIX));
  try {
    const local = join(folder, fileName);
    writeFileSync(local, content);
    adb("push", local, `${DOWNLOADS}/${fileName}`);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** The bytes of a file that a test saved through the system picker. */
export function readFile(fileName: string): Buffer {
  return adbBytes("exec-out", "cat", locate(fileName));
}
