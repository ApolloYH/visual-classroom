import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "public");

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Required files
const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "labs.js",
  "favicon.svg",
  "_headers",
  "assets/dog.webp",
  "data/catalog.json",
  "data/models.json",
];
for (const rel of requiredFiles) {
  const fp = path.join(pub, rel);
  assert(fs.existsSync(fp), `Missing required file: public/${rel}`);
}
for (const rootRel of ["src/worker.ts", "src/daily.ts", "migrations/0001_init.sql", "migrations/0002_daily.sql", "cloudflare.config.ts", "vite.config.ts"]) {
  assert(fs.existsSync(path.join(root, rootRel)), `Missing required project file: ${rootRel}`);
}

// 2. HTML shell size & zero base64 image bloat
const html = fs.readFileSync(path.join(pub, "index.html"), "utf8");
assert(Buffer.byteLength(html, "utf8") < 50 * 1024, "index.html exceeds 50 KB");
assert(!html.includes("data:image/"), "index.html must not inline base64 images");

// 3. JS syntax checks
for (const jsFile of ["app.js", "labs.js"]) {
  try {
    execFileSync(process.execPath, ["--check", path.join(pub, jsFile)], { stdio: "pipe" });
  } catch (err) {
    errors.push(`Syntax error in public/${jsFile}: ${err.stderr?.toString() || err.message}`);
  }
}

// 4. Validate catalog.json
const catalog = JSON.parse(fs.readFileSync(path.join(pub, "data/catalog.json"), "utf8"));
const items = catalog.items || {};
const plates = catalog.plates || {};
const spec = catalog.spec || {};
const itemIds = Object.keys(items);
assert(itemIds.length >= 600, `Expected >= 600 items, got ${itemIds.length}`);

const ALLOWED_ORIGS = new Set(["课堂", "核心", "补充", "拓展"]);
const MULTI_HUB_URLS = new Set(["https://cswork.org/oa/sims"]);
const seenCatUrls = new Map();
let checkedImages = 0;

for (const [id, item] of Object.entries(items)) {
  assert(item.id === id, `Item key mismatch: ${id}`);
  assert(typeof item.u === "string" && /^https?:\/\//.test(item.u), `Invalid URL on ${id}: ${item.u}`);
  assert(ALLOWED_ORIGS.has(item.orig), `Unexpected orig on ${id}: ${item.orig}`);

  const normUrl = item.u.replace(/\/+$/, "");
  if (!MULTI_HUB_URLS.has(normUrl)) {
    const key = `${item.g}::${normUrl}`;
    if (seenCatUrls.has(key)) {
      errors.push(`Duplicate URL in category ${item.g}: ${seenCatUrls.get(key)} and ${id} (${normUrl})`);
    } else {
      seenCatUrls.set(key, id);
    }
  }

  const plate = plates[id];
  const diagram = spec[id];
  assert(plate || diagram, `Item ${id} has neither plate nor diagram spec`);
  if (plate) {
    assert(Array.isArray(plate.src) && plate.src.length > 0, `Plate ${id} has empty src`);
    for (const relSrc of plate.src) {
      assert(!relSrc.startsWith("data:"), `Plate ${id} still contains inline data URI`);
      const imgPath = path.join(pub, relSrc);
      if (!fs.existsSync(imgPath)) {
        errors.push(`Missing plate image file for ${id}: public/${relSrc}`);
      } else {
        const buf = fs.readFileSync(imgPath);
        assert(buf.length > 100 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP",
          `Invalid WebP file for ${id}: public/${relSrc}`);
        checkedImages++;
      }
    }
  }
}

// Verify topics reference only existing items
for (const [group, topics] of Object.entries(catalog.topics || {})) {
  for (const [topicName, ids] of Object.entries(topics)) {
    for (const id of ids) {
      assert(Boolean(items[id]), `Topic ${group}/${topicName} references missing item ${id}`);
    }
  }
}

// 5. Validate models.json
const modelsPayload = JSON.parse(fs.readFileSync(path.join(pub, "data/models.json"), "utf8"));
assert(Array.isArray(modelsPayload.models) && modelsPayload.models.length > 3000,
  `Expected > 3000 models, got ${modelsPayload.models?.length}`);
for (let i = 0; i < modelsPayload.models.length; i++) {
  const row = modelsPayload.models[i];
  if (!Array.isArray(row) || row.length < 5 || !/^https?:\/\//.test(row[1])) {
    errors.push(`Invalid model row at index ${i}`);
    break;
  }
}

if (errors.length > 0) {
  console.error(`CI validation failed with ${errors.length} error(s):`);
  for (const e of errors.slice(0, 30)) console.error("  -", e);
  process.exit(1);
}

console.log(
  `CI check passed: ${itemIds.length} catalog items, ${checkedImages} verified WebP plates, ${modelsPayload.models.length} model atlas entries.`
);
