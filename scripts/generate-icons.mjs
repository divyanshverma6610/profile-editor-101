/**
 * Portraitify icon pipeline.
 * Rasterizes scripts/icon-source.svg into every asset the PWA needs:
 *  - public/icons/icon-{72,96,128,144,152,192,384,512}x{...}.png
 *  - public/apple-touch-icon.png (180x180)
 *  - public/favicon-16x16.png, public/favicon-32x32.png
 *  - public/favicon.ico (multi-size 16/32/48, PNG payloads)
 *  - public/og-image.png (1200x630 social card)
 *
 * Run: node scripts/generate-icons.mjs
 */
import sharp from "sharp";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const SRC = path.join(root, "public/mark.svg");
const ICONS_DIR = path.join(root, "public/icons");
const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

const mark = await readFile(SRC, "utf8");
const svg = await readFile(path.join(root, "scripts/icon-source.svg"));

await mkdir(ICONS_DIR, { recursive: true });

async function pngAt(size) {
  // Oversample the vector source for crisp results at small sizes.
  return sharp(svg, { density: 384 })
    .resize(size, size, { fit: "contain", background: "#000000" })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// ---- PWA icons -----------------------------------------------------------
for (const size of SIZES) {
  const out = path.join(ICONS_DIR, `icon-${size}x${size}.png`);
  await writeFile(out, await pngAt(size));
  console.log("wrote", path.relative(root, out));
}

// ---- Favicons -------------------------------------------------------------
await writeFile(path.join(root, "public/favicon-16x16.png"), await pngAt(16));
await writeFile(path.join(root, "public/favicon-32x32.png"), await pngAt(32));
await writeFile(path.join(root, "public/apple-touch-icon.png"), await pngAt(180));
console.log("wrote public/favicon-16x16.png, public/favicon-32x32.png, public/apple-touch-icon.png");

// Multi-size ICO hand-assembled (PNG payloads are valid inside ICO).
async function buildIco(entries) {
  const count = entries.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  let offset = 6 + 16 * count;
  const dirs = [];
  for (const { size, buf } of entries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(size >= 256 ? 0 : size, 0);
    dir.writeUInt8(size >= 256 ? 0 : size, 1);
    dir.writeUInt8(0, 2);
    dir.writeUInt8(0, 3);
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(buf.length, 8);
    dir.writeUInt32LE(offset, 12);
    offset += buf.length;
    dirs.push(dir);
  }
  return Buffer.concat([header, ...dirs, ...entries.map((e) => e.buf)]);
}

const icoSizes = [16, 32, 48];
const icoEntries = [];
for (const s of icoSizes) icoEntries.push({ size: s, buf: await pngAt(s) });
await writeFile(path.join(root, "public/favicon.ico"), await buildIco(icoEntries));
console.log("wrote public/favicon.ico (16/32/48)");

// ---- OG image (1200x630) ---------------------------------------------------
const horizon = await sharp("public/horizon.webp").resize(1200, 630, { fit: "fill" }).toBuffer();
const paper = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
     <radialGradient id="wash" cx="26%" cy="49%" r="57%">
       <stop offset="0.3" stop-color="#f6f8ff" stop-opacity=".95"/>
       <stop offset="1" stop-color="#f6f8ff" stop-opacity=".27"/>
     </radialGradient>
     <rect width="1200" height="630" fill="url(#wash)"/>
   </svg>`
);
const portrait = await sharp("public/proofs/hero-screenprint.webp").resize(590).toBuffer();
const logo = await sharp(Buffer.from(mark)).resize(65).png().toBuffer();
const wordmark = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <g font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif" fill="#0b142c">
      <text x="73" y="330" font-size="92" font-weight="700" letter-spacing="-6">Portraitify</text>
      <text x="77" y="398" font-size="36" letter-spacing="-1">Generative portrait studio</text>
    </g>
  </svg>`
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f6f8ff" } })
  .composite([
    { input: horizon, left: 0, top: 0 },
    { input: paper, left: 0, top: 0 },
    { input: portrait, left: 576, top: 40, blend: "multiply" },
    { input: logo, left: 73, top: 159 },
    { input: wordmark, left: 0, top: 0 },
  ])
  .png({ palette: true, quality: 94, compressionLevel: 9 })
  .toFile(path.join(root, "public/og-image.png"));
console.log("wrote public/og-image.png (1200x630)");
