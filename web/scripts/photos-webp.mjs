// Builds WebP sizes (and the hero's 4:5 phone crop) for the stand-in photographs listed in
// .taste-skill/found.json, from the Wikimedia Commons originals. ffmpeg is not installed here,
// so this stands in for photos.mjs's WebP step. Usage: node scripts/photos-webp.mjs [id ...]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/assets/img');
const found = JSON.parse(fs.readFileSync(path.join(root, '.taste-skill/found.json'), 'utf8')).photos;
const HERO = 'f106015706';
const IDS = ['f106015706', 'f73321971', 'f127785321', 'f9959071', 'f133642380', 'f41615288', 'f21127633', 'f51280784', 'f141113655', 'f22689161'];
const ONLY = process.argv.slice(2);
const CAP = { hero: 400 * 1024, other: 250 * 1024 };

for (const id of IDS.filter((x) => !ONLY.length || ONLY.includes(x))) {
  const p = found.find((x) => x.id === id);
  const name = decodeURIComponent(p.url.split('/').pop());
  const want = id === HERO ? 2880 : 1920;
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=${want}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'site-builder/1.0' } });
  if (!res.ok) throw new Error(`${id}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  const sizes = (id === HERO ? [640, 960, 1440, 1920, 2400] : [640, 960, 1280, 1600]).filter((w) => w <= meta.width);
  const cap = id === HERO ? CAP.hero : CAP.other;
  const made = [];
  for (const w of sizes) {
    let q = 78, data;
    do { data = await sharp(buf).resize({ width: w }).webp({ quality: q }).toBuffer(); q -= 6; } while (data.length > cap && q > 40);
    if (data.length > cap) continue;
    fs.writeFileSync(path.join(out, `photo-${id}-${w}.webp`), data);
    made.push(`${w}w ${Math.round(data.length / 1024)}KB`);
  }
  if (id === HERO) {
    // 4:5 phone crop, the array on the right of the frame kept in view
    const crop = await sharp(buf).resize(780, 975, { fit: 'cover', position: 'right' }).webp({ quality: 74 }).toBuffer();
    fs.writeFileSync(path.join(out, `photo-${id}-phone.webp`), crop);
    made.push(`phone ${Math.round(crop.length / 1024)}KB`);
  }
  console.log(id, `${meta.width}x${meta.height}`, made.join(', '));
}
