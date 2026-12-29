// Renders the project stills in public/images/projects from the GLSL in this folder.
//
//   node scripts/scenes/render.mjs                 all scenes, full quality
//   node scripts/scenes/render.mjs staygate        one scene
//   node scripts/scenes/render.mjs staygate --draft [--size=960] [--spp=8] [--out=dir]
//
// Headless Chrome is only used as a WebGL2 host: every pixel comes from <scene>.glsl, which is
// path traced a few samples at a time into a float buffer, graded by post.glsl, then encoded
// to WebP by sharp. A scene file is a list of passes, each introduced by a header line:
//
//   //@ <name> <W>x<H>[x<D>] <format> [iterate=N] [verts=N] [repeat]   baked texture
//   //@ main spp=N [exposure=N] [bloom=N]                              the picture itself
//
// Later passes can read every earlier one through a sampler of the same name.
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { gpu } from './gpu.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const draft = args.includes('--draft');
const names = args.filter((a) => !a.startsWith('--'));
const scenes = names.length ? names : ['staygate', 'we-trade', 'triprush', 'open-source'];
const outDir = option('out', draft ? path.join(tmpdir(), 'scenes') : path.resolve(here, '../../public/images/projects'));

const glsl = (file) => readFile(path.join(here, file), 'utf8');

function parsePasses(source) {
  const [shared, ...chunks] = source.split(/^\/\/@ /m);
  return chunks.map((chunk) => {
    const [header, ...body] = chunk.split('\n');
    const [name, ...words] = header.trim().split(/\s+/);
    const pass = { name, code: shared + body.join('\n') };
    for (const word of words) {
      if (/^\d+x\d+/.test(word)) pass.size = word.split('x').map(Number);
      else if (word.includes('=')) pass[word.split('=')[0]] = Number(word.split('=')[1]);
      else if (word === 'repeat') pass.repeat = true;
      else pass.format = word;
    }
    return pass;
  });
}

// Fine monochrome grain, applied after resizing. Anything weaker is quantised away by the
// encoder in the dark skies, which then show bands.
function addGrain({ data, info: { width, height, channels } }, strength) {
  let seed = 7;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  for (let i = 0; i < data.length; i += channels) {
    const grain = (random() + random() + random() - 1.5) * strength;
    for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round(data[i + c] + grain)));
  }
  return sharp(data, { raw: { width, height, channels } });
}

// Highest WebP quality that stays inside the byte budget.
async function encode(master, width, height, maxBytes, file) {
  const resized = await sharp(master).resize(width, height, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const image = addGrain(resized, 5);
  let best;
  for (let low = 40, high = 94; low <= high; ) {
    const quality = (low + high) >> 1;
    const buffer = await image.clone().webp({ quality, effort: 6, smartSubsample: true, preset: 'photo' }).toBuffer();
    if (buffer.length <= maxBytes) [best, low] = [{ buffer, quality }, quality + 1];
    else high = quality - 1;
  }
  if (!best) throw new Error(`${file} does not fit ${maxBytes} bytes`);
  await writeFile(file, best.buffer);
  console.log(`  ${file}  ${(best.buffer.length / 1024).toFixed(1)} KB, q${best.quality}`);
}

// Vulkan compiles the lodge shader in seconds; Direct3D needs about a minute (--angle=d3d11).
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu-watchdog', '--ignore-gpu-blocklist', `--use-angle=${option('angle', 'vulkan')}`] });
try {
  await mkdir(outDir, { recursive: true });
  const [common, post] = await Promise.all([glsl('common.glsl'), glsl('post.glsl')]);
  for (const name of scenes) {
    const started = Date.now();
    const passes = parsePasses(await glsl(`${name}.glsl`));
    const main = passes.at(-1);
    const width = Number(option('size', draft ? 960 : 2560));
    const spp = Number(option('spp', draft ? 8 : main.spp));
    const page = await browser.newPage();
    page.on('console', (message) => message.text().startsWith('[.WebGL') || console.log(`  ${message.text()}`));
    const png = await page.evaluate(gpu, { common, post, passes, width, height: Math.round((width * 9) / 16), spp });
    await page.close();
    const master = Buffer.from(png, 'base64');
    if (draft) await writeFile(path.join(outDir, `${name}.png`), master);
    else {
      await encode(master, 1920, 1080, 150 * 1024, path.join(outDir, `${name}.webp`));
      await encode(master, 960, 540, 45 * 1024, path.join(outDir, `${name}-card.webp`));
    }
    console.log(`${name}: ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
} finally {
  await browser.close();
}
