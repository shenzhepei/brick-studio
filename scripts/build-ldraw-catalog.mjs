import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const sourceRoot = path.resolve(process.argv[2] ?? "");
const outputFile = path.resolve(process.argv[3] ?? "public/ldraw/catalog.json");

if (!process.argv[2]) {
  throw new Error("Usage: node scripts/build-ldraw-catalog.mjs <ldraw-root> [output-file]");
}

const filePaths = new Map();

async function indexDirectory(directory, prefix = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = path.posix.join(prefix, entry.name);
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await indexDirectory(absolute, relative);
    else filePaths.set(relative.toLowerCase(), absolute);
  }
}

await indexDirectory(path.join(sourceRoot, "parts"), "parts");
await indexDirectory(path.join(sourceRoot, "p"), "p");

function resolveReference(reference, parent) {
  const normalized = reference.trim().replaceAll("\\", "/").toLowerCase();
  const relative = path.posix.join(path.posix.dirname(parent), normalized);
  const candidates = normalized.startsWith("parts/") || normalized.startsWith("p/")
    ? [normalized]
    : normalized.startsWith("s/")
      ? [`parts/${normalized}`]
      : normalized.startsWith("48/") || normalized.startsWith("8/")
        ? [`p/${normalized}`, `parts/${normalized}`]
        : [relative, `parts/${normalized}`, `p/${normalized}`];
  return candidates.find((candidate) => filePaths.has(candidate));
}

function includePoint(bounds, x, y, z) {
  bounds.minX = Math.min(bounds.minX, x);
  bounds.minY = Math.min(bounds.minY, y);
  bounds.minZ = Math.min(bounds.minZ, z);
  bounds.maxX = Math.max(bounds.maxX, x);
  bounds.maxY = Math.max(bounds.maxY, y);
  bounds.maxZ = Math.max(bounds.maxZ, z);
}

function includeTransformedBounds(bounds, child, values) {
  const [x, y, z, a, b, c, d, e, f, g, h, i] = values;
  for (const px of [child.minX, child.maxX]) {
    for (const py of [child.minY, child.maxY]) {
      for (const pz of [child.minZ, child.maxZ]) {
        includePoint(bounds, x + a * px + b * py + c * pz, y + d * px + e * py + f * pz, z + g * px + h * py + i * pz);
      }
    }
  }
}

const boundsCache = new Map();
const pending = new Set();

async function readBounds(relativePath) {
  if (boundsCache.has(relativePath)) return boundsCache.get(relativePath);
  if (pending.has(relativePath)) return null;
  pending.add(relativePath);

  const bounds = {
    minX: Infinity, minY: Infinity, minZ: Infinity,
    maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
  };
  const source = await readFile(filePaths.get(relativePath), "utf8");
  for (const rawLine of source.split(/\r?\n/)) {
    const fields = rawLine.trim().split(/\s+/);
    const type = fields[0];
    if (type === "1" && fields.length >= 15) {
      const reference = fields.slice(14).join(" ");
      const childPath = resolveReference(reference, relativePath);
      if (!childPath) continue;
      const childBounds = await readBounds(childPath);
      if (childBounds) includeTransformedBounds(bounds, childBounds, fields.slice(2, 14).map(Number));
      continue;
    }
    const pointCount = type === "2" ? 2 : type === "3" ? 3 : type === "4" || type === "5" ? 4 : 0;
    for (let point = 0; point < pointCount; point += 1) {
      const offset = 2 + point * 3;
      includePoint(bounds, Number(fields[offset]), Number(fields[offset + 1]), Number(fields[offset + 2]));
    }
  }

  pending.delete(relativePath);
  const result = Number.isFinite(bounds.minX) ? bounds : null;
  boundsCache.set(relativePath, result);
  return result;
}

function categoryFor(name) {
  const value = name.toLowerCase();
  if (/minifig|figure|head|torso|arm |hand |leg |hair|helmet/.test(value)) return "minifig";
  if (/technic|axle|gear|pin |connector|beam|liftarm|pneumatic/.test(value)) return "technic";
  if (/wheel|tyre|tire|vehicle|car |truck|motorcycle|train|chassis|steering/.test(value)) return "vehicle";
  if (/window|door|wall|fence|panel|arch|column|roof|stair|ladder/.test(value)) return "building";
  if (/pattern|sticker|logo|print|decorat/.test(value)) return "decorated";
  if (/brick|plate|tile|slope|baseplate/.test(value)) return "basic";
  return "other";
}

function gridSize(span) {
  return Math.max(1, Math.min(64, Math.ceil(span / 20 - 0.02)));
}

const rootFiles = [...filePaths.keys()]
  .filter((file) => /^parts\/[^/]+\.dat$/.test(file))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const catalog = [];

for (let index = 0; index < rootFiles.length; index += 1) {
  const relativePath = rootFiles[index];
  const source = await readFile(filePaths.get(relativePath), "utf8");
  const firstLine = source.split(/\r?\n/, 1)[0].replace(/^0\s+/, "").trim();
  const bounds = await readBounds(relativePath);
  if (!bounds) continue;
  const file = path.posix.basename(relativePath);
  const width = gridSize(bounds.maxX - bounds.minX);
  const depth = gridSize(bounds.maxZ - bounds.minZ);
  const connectionHeight = bounds.maxY > 0.02 ? bounds.maxY : bounds.maxY - bounds.minY;
  const height = Math.max(0.08, Number((connectionHeight / 20 * 0.8).toFixed(4)));
  catalog.push([file, firstLine || file, categoryFor(firstLine), width, depth, height]);
  if ((index + 1) % 1000 === 0) process.stdout.write(`Indexed ${index + 1}/${rootFiles.length}\r`);
}

await mkdir(path.dirname(outputFile), { recursive: true });
await writeFile(outputFile, `${JSON.stringify({ version: "2026-07", parts: catalog })}\n`);
console.log(`Indexed ${catalog.length} LDraw parts into ${outputFile}.`);
