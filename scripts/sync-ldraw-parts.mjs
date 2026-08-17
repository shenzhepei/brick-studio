import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { spawn } from "node:child_process";

const COMPLETE_LIBRARY_URL = "https://library.ldraw.org/library/updates/complete.zip";
const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "brick-studio-ldraw-"));
const archive = path.join(temporaryRoot, "complete.zip");
const extracted = path.join(temporaryRoot, "library");

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)));
  });
}

try {
  console.log("Downloading the official LDraw complete library...");
  const response = await fetch(COMPLETE_LIBRARY_URL);
  if (!response.ok || !response.body) throw new Error(`Unable to download LDraw library: ${response.status}`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(archive));
  await mkdir(extracted, { recursive: true });
  await run("unzip", ["-q", archive, "ldraw/parts/*", "ldraw/p/*", "-d", extracted]);
  await run(process.execPath, [
    new URL("build-ldraw-catalog.mjs", import.meta.url).pathname,
    path.join(extracted, "ldraw"),
    new URL("../public/ldraw/catalog.json", import.meta.url).pathname,
  ]);
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
}
