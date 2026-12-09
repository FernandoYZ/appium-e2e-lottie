// Builds lottie.apk from a local checkout of Lottie and copies it into local/, where the suite
// looks for it, so unreleased fixes can be tested before a release is published.
// Usage: pnpm apk:local [path-to-lottie]   (or LOTTIE_PROJECT in .env)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

if (existsSync(".env")) process.loadEnvFile(".env");

const project = process.argv[2] || process.env.LOTTIE_PROJECT;
if (!project) throw new Error("Give the Lottie checkout: pnpm apk:local <path>, or LOTTIE_PROJECT in .env");
const root = resolve(project);
if (!existsSync(join(root, "app"))) throw new Error(`${root} is not a Lottie checkout (no app/ folder)`);

const windows = process.platform === "win32";
// A .bat needs a shell on Windows, which neither looks in cwd nor quotes paths with spaces.
const gradlew = windows ? `"${join(root, "gradlew.bat")}"` : "./gradlew";
execFileSync(`${gradlew} :app:assembleRelease --quiet`, { cwd: root, stdio: "inherit", shell: true });

const output = join(root, "app/build/outputs/apk/release");
const metadata = JSON.parse(await readFile(join(output, "output-metadata.json"), "utf8"));
const { versionName, outputFile } = metadata.elements[0];
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { cwd: root, encoding: "utf8" }).trim();
const source = `local ${versionName} (${commit}${dirty ? ", uncommitted changes" : ""})`;

await mkdir("local", { recursive: true });
await copyFile(join(output, outputFile), "local/lottie.apk");
await writeFile("local/release.txt", `${source}\n`);
console.log(`local/lottie.apk ← Lottie ${source}`);
