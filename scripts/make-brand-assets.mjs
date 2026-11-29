// Generates static brand assets used by Next.js metadata file conventions:
//   src/app/apple-icon.png        (180×180, from src/app/icon.svg)
//   src/app/opengraph-image.jpg   (1200×630 share card)
//   src/app/twitter-image.jpg     (same card)
//   node scripts/make-brand-assets.mjs
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const app = path.join(root, "src", "app");

await sharp(path.join(app, "icon.svg"), { density: 400 }).resize(180, 180).png().toFile(path.join(app, "apple-icon.png"));

const W = 1200;
const H = 630;
// Diagonal ivory/charcoal split, as in the hero.
const background = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f5f3ef"/>
  <polygon points="${W * 0.57},0 ${W},0 ${W},${H} ${W * 0.41},${H}" fill="#17191d"/>
  <text x="${W * 0.5}" y="250" font-family="Helvetica, Arial, sans-serif" font-size="190" font-weight="600" letter-spacing="-9" fill="#eeece8">BHUMI</text>
  <text x="64" y="104" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="700" fill="#111827" letter-spacing="-1">Bhumi</text>
  <text x="64" y="132" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="600" fill="#111827" letter-spacing="5">INTERIOR DESIGN</text>
  <text x="64" y="420" font-family="Helvetica, Arial, sans-serif" font-size="54" fill="#111827" letter-spacing="-2">Spaces That Feel</text>
  <text x="64" y="486" font-family="Georgia, serif" font-style="italic" font-size="62" fill="#111827">Like Home</text>
  <text x="64" y="560" font-family="Helvetica, Arial, sans-serif" font-size="17" font-weight="600" fill="#4b5563" letter-spacing="4">RAJKOT · GUJARAT</text>
</svg>`);

const pavilion = await sharp(path.join(root, "public", "media", "hero", "pavilion-concept.webp"))
  .resize({ width: 640 })
  .toBuffer();
const card = await sharp(background)
  .composite([{ input: pavilion, left: 560, top: 262 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toBuffer();
await fs.writeFile(path.join(app, "opengraph-image.jpg"), card);
await fs.writeFile(path.join(app, "twitter-image.jpg"), card);
const alt = "Bhumi Interior Design — Spaces That Feel Like Home. Interior design studio in Rajkot.";
await fs.writeFile(path.join(app, "opengraph-image.alt.txt"), alt);
await fs.writeFile(path.join(app, "twitter-image.alt.txt"), alt);
console.log("brand assets written");
