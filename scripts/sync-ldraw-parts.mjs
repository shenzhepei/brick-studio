import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const LIBRARY_URL = "https://library.ldraw.org/library/official";
const OUTPUT_DIR = new URL("../public/ldraw/", import.meta.url);
const ROOT_PARTS = [
  "3005.dat", "3004.dat", "3010.dat", "3003.dat", "3002.dat", "3001.dat", "3020.dat", "3032.dat",
  "60592.dat", "60623.dat", "14716.dat", "3039.dat", "4490.dat",
  "30149.dat", "4624c01.dat", "3829c01.dat", "2437.dat", "4079.dat",
];

const downloaded = new Set();
const fileMap = {};
const pending = [];

function normalizeReference(reference) {
  return reference.trim().replaceAll("\\", "/").toLowerCase();
}

function candidatePaths(reference) {
  const normalized = normalizeReference(reference);
  if (normalized.startsWith("parts/") || normalized.startsWith("p/")) return [normalized];
  if (normalized.startsWith("s/")) return [`parts/${normalized}`];
  if (normalized.startsWith("48/") || normalized.startsWith("8/")) return [`p/${normalized}`];
  return [`parts/${normalized}`, `p/${normalized}`];
}

async function fetchLibraryFile(reference) {
  const candidates = candidatePaths(reference);
  for (const candidate of candidates) {
    try {
      return { candidate, text: await readFile(path.join(OUTPUT_DIR.pathname, candidate), "utf8") };
    } catch {
      // Check every possible local directory before making a network request.
    }
  }
  for (const candidate of candidates) {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const response = await fetch(`${LIBRARY_URL}/${candidate}`);
      if (response.ok) return { candidate, text: await response.text() };
      if (response.status === 404) break;
      if (response.status === 429 || response.status >= 500) {
        await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
        if (attempt === 11) throw new Error(`Unable to download ${candidate}: ${response.status}`);
        continue;
      }
      throw new Error(`Unable to download ${candidate}: ${response.status}`);
    }
  }
  throw new Error(`LDraw dependency not found: ${reference}`);
}

async function download(reference) {
  const referenceKey = normalizeReference(reference);
  if (downloaded.has(referenceKey)) return;
  downloaded.add(referenceKey);

  const { candidate, text } = await fetchLibraryFile(reference);
  const normalizedReference = reference.trim().replaceAll("\\", "/");
  fileMap[normalizedReference] = candidate;
  fileMap[normalizedReference.toLowerCase()] = candidate;
  const destination = path.join(OUTPUT_DIR.pathname, candidate);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, text);

  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith("1 ")) continue;
    const fields = line.trim().split(/\s+/);
    pending.push(fields.slice(14).join(" "));
  }
}

await mkdir(OUTPUT_DIR, { recursive: true });
for (const file of ["LDConfig.ldr", "CAreadme.txt"]) {
  try {
    await readFile(new URL(file, OUTPUT_DIR));
  } catch {
    const response = await fetch(`${LIBRARY_URL}/${file}`);
    if (!response.ok) throw new Error(`Unable to download ${file}: ${response.status}`);
    await writeFile(new URL(file, OUTPUT_DIR), await response.text());
  }
}

pending.push(...ROOT_PARTS);
while (pending.length) {
  const batch = pending.splice(0, 1);
  await Promise.all(batch.map(download));
}

await writeFile(new URL("file-map.json", OUTPUT_DIR), `${JSON.stringify(fileMap, null, 2)}\n`);
for (const [reference, candidate] of Object.entries(fileMap)) {
  const alias = normalizeReference(reference);
  const aliasPath = path.join(OUTPUT_DIR.pathname, "parts", alias);
  if (`parts/${alias}` === candidate) continue;
  await mkdir(path.dirname(aliasPath), { recursive: true });
  await writeFile(aliasPath, await readFile(path.join(OUTPUT_DIR.pathname, candidate)));
}

console.log(`Synced ${downloaded.size} curated LDraw files.`);
