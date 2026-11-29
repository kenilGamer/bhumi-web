// Imports the curated legacy photographs into public/media/legacy.
//
//   node scripts/import-legacy-media.mjs [legacyDir]
//
// Processing is deliberately light and non-destructive to content:
//  - EXIF orientation is applied, metadata stripped
//  - images larger than 2400px on the long edge are downscaled
//  - mild, uniform colour correction (levels normalisation + slight
//    desaturation of phone-camera over-saturation)
// No retouching, no watermark removal, no content-aware fill. Originals in
// the legacy folder are never modified.
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const legacyDir = path.resolve(
  process.argv[2] ?? path.join(root, "..", "Bhumi-old", "frontend", "public", "web"),
);
const outDir = path.join(root, "public", "media", "legacy");
const manifestIn = path.join(root, "src", "content", "media", "legacy-selection.json");
const manifestOut = path.join(root, "src", "content", "media", "legacy-media.generated.json");

const { items } = JSON.parse(await fs.readFile(manifestIn, "utf8"));
await fs.mkdir(outDir, { recursive: true });

const ids = new Set();
const out = [];
for (const item of items) {
  if (ids.has(item.id)) throw new Error(`duplicate id ${item.id}`);
  ids.add(item.id);
  const src = path.join(legacyDir, `img2 (${item.n}).jpg`);
  const dest = path.join(outDir, `${item.id}.jpg`);
  const info = await sharp(src)
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .normalise({ lower: 0.5, upper: 99.5 })
    .modulate({ saturation: 0.94 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(dest);
  out.push({
    id: item.id,
    src: `/media/legacy/${item.id}.jpg`,
    width: info.width,
    height: info.height,
    alt: item.alt,
    category: item.category,
    kind: item.kind,
    group: item.group ?? null,
    focus: item.focus ?? "50% 50%",
    watermark: item.watermark ?? null,
    origin: `Bhumi-old/frontend/public/web/img2 (${item.n}).jpg`,
    provenance: "unverified",
  });
  console.log(`${item.id.padEnd(32)} ${info.width}x${info.height}`);
}
await fs.writeFile(manifestOut, JSON.stringify(out, null, 2) + "\n");
console.log(`\n${out.length} images -> ${path.relative(root, outDir)}`);
