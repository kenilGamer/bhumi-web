// Builds labelled contact sheets + a metadata JSON for the legacy photo library.
// Usage: node scripts/contact-sheets.mjs <sourceDir> <outDir>
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const [src, out] = process.argv.slice(2);
if (!src || !out) throw new Error("usage: contact-sheets.mjs <src> <out>");
await fs.mkdir(out, { recursive: true });

const num = (f) => Number(f.match(/\((\d+)\)/)?.[1] ?? 0);
const files = (await fs.readdir(src))
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .sort((a, b) => num(a) - num(b));

const W = 320, H = 240, COLS = 6, ROWS = 4, PER = COLS * ROWS;
const meta = [];

for (let s = 0; s * PER < files.length; s++) {
  const batch = files.slice(s * PER, (s + 1) * PER);
  const tiles = await Promise.all(
    batch.map(async (f, i) => {
      const p = path.join(src, f);
      const img = sharp(p).rotate();
      const m = await img.metadata();
      const stat = await fs.stat(p);
      const w = m.autoOrient?.width ?? m.width, h = m.autoOrient?.height ?? m.height;
      meta.push({ file: f, n: num(f), width: w, height: h, bytes: stat.size });
      const label = Buffer.from(
        `<svg width="${W}" height="${H}"><rect x="0" y="0" width="70" height="26" fill="black"/>` +
          `<text x="6" y="19" font-family="Arial" font-size="18" fill="#fff">${num(f)}</text>` +
          `<text x="${W - 6}" y="${H - 6}" text-anchor="end" font-family="Arial" font-size="13" fill="#ff0" stroke="#000" stroke-width="0.6">${w}x${h}</text></svg>`
      );
      const buf = await img
        .resize(W, H, { fit: "contain", background: "#222" })
        .composite([{ input: label }])
        .jpeg({ quality: 70 })
        .toBuffer();
      return { input: buf, left: (i % COLS) * W, top: Math.floor(i / COLS) * H };
    })
  );
  await sharp({ create: { width: W * COLS, height: H * ROWS, channels: 3, background: "#111" } })
    .composite(tiles)
    .jpeg({ quality: 72 })
    .toFile(path.join(out, `sheet-${String(s + 1).padStart(2, "0")}.jpg`));
}
meta.sort((a, b) => a.n - b.n);
await fs.writeFile(path.join(out, "meta.json"), JSON.stringify(meta, null, 1));
console.log(`${files.length} images -> ${Math.ceil(files.length / PER)} sheets`);
