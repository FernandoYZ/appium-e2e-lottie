// Downloads lottie.apk from a public GitHub release of Lottie into local/ and checks its SHA-256
// against the lottie.apk.sha256 asset published with it. Usage: pnpm apk [tag]
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

if (existsSync(".env")) process.loadEnvFile(".env");

const DEFAULT_RELEASE = "v0.2.1";
const tag = process.argv[2] || process.env.LOTTIE_RELEASE || DEFAULT_RELEASE;
const base = `https://github.com/FernandoYZ/lottie-app/releases/download/${tag}`;

async function download(name) {
  const response = await fetch(`${base}/${name}`);
  if (!response.ok) throw new Error(`${name} (${tag}): HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

const [apk, checksumFile] = await Promise.all([download("lottie.apk"), download("lottie.apk.sha256")]);
const expected = checksumFile.toString("utf8").trim().split(/\s+/)[0].toLowerCase();
const actual = createHash("sha256").update(apk).digest("hex");
if (actual !== expected) {
  throw new Error(`lottie.apk (${tag}): SHA-256 ${actual} does not match the published ${expected}`);
}

await mkdir("local", { recursive: true });
await writeFile("local/lottie.apk", apk);
await writeFile("local/release.txt", `${tag}\n`);
console.log(`local/lottie.apk ← Lottie ${tag} (SHA-256 ${actual})`);
