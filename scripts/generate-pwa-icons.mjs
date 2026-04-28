/**
 * Rasterizes public/icons/icon.svg into PNGs for manifest + favicon / Apple touch.
 * Run: npm run icons  (requires devDependency sharp)
 */
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const svgPath = join(root, 'public/icons/icon.svg');
const svg = readFileSync(svgPath);

/** Matches manifest + favicon / iOS home screen */
const sizes = [32, 72, 96, 128, 144, 152, 180, 192, 384, 512];

async function main() {
  for (const s of sizes) {
    const out = join(root, `public/icons/icon-${s}x${s}.png`);
    await sharp(svg, { density: 360 })
      .resize(s, s, { fit: 'fill' })
      .png({ compressionLevel: 9 })
      .toFile(out);
    console.log('wrote', `icons/icon-${s}x${s}.png`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
