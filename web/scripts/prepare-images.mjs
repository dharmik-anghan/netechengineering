// Crops and converts the client's logo (web/brand/logo-source.jpg) into web-ready assets in public/img.
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = (f) => path.resolve(root, '../brand', f);
const out = (f) => path.resolve(root, '../public/img', f);

const LOGO = src('logo-source.jpg');

// White -> transparent ("colour to alpha"), optional recolour of the dark navy parts.
async function toTransparent(input, region, file, { invertDark = false } = {}) {
  const { data, info } = await sharp(input).extract(region).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const a = Math.max(255 - r, 255 - g, 255 - b) / 255;
    if (a < 0.06) { data[i + 3] = 0; continue; }
    const un = (c) => Math.max(0, Math.min(255, Math.round((c - 255 * (1 - a)) / a)));
    let R = un(r), G = un(g), B = un(b);
    const isBlue = B > R + 80 && B > 150;
    if (invertDark && !isBlue) { R = G = B = 255; }
    data[i] = R; data[i + 1] = G; data[i + 2] = B; data[i + 3] = Math.round(a * 255);
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(out(file));
}

const mark = { left: 155, top: 415, width: 230, height: 260 };
await toTransparent(LOGO, mark, 'mark.png');

// The full lockup: the mark, NETech and ENGINEERING. A white copy is for the navy ground.
const lockup = { left: 155, top: 415, width: 775, height: 260 };
await toTransparent(LOGO, lockup, 'logo.png');
await toTransparent(LOGO, lockup, 'logo-white.png', { invertDark: true });
for (const f of ['logo.png', 'logo-white.png']) {
  const buf = await sharp(out(f)).trim().toBuffer();
  await sharp(buf).resize({ height: 120 }).png({ compressionLevel: 9 }).toFile(out(f));
}

// Favicon / touch icon from the mark.
await sharp(out('mark.png')).resize(180, 180, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
  .flatten({ background: '#ffffff' }).png().toFile(out('apple-touch-icon.png'));
await sharp(out('mark.png')).resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(out('favicon.png'));


console.log('images ready');
