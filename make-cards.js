import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INPUT_DIR = path.join(__dirname, "input");
const OUTPUT_DIR = path.join(__dirname, "output");

// Open Graph / Twitter Card "summary_large_image" recommended size.
const WIDTH = 1200;
const HEIGHT = 630;

// Source image extensions sharp can read that we care about here.
const INPUT_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".tiff", ".gif", ".avif"]);

function formatBytes(bytes) {
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

async function processImage(fileName) {
  const baseName = path.parse(fileName).name; // e.g. "home" from "home.png"
  const inputPath = path.join(INPUT_DIR, fileName);

  // Resize so the image COVERS 1200x630, then center-crop the overflow.
  // `fit: "cover"` preserves aspect ratio (no distortion); `position: "centre"`
  // keeps the middle of the image.
  const base = sharp(inputPath).resize(WIDTH, HEIGHT, {
    fit: "cover",
    position: "centre",
  });

  const pngPath = path.join(OUTPUT_DIR, `${baseName}.png`);
  const jpgPath = path.join(OUTPUT_DIR, `${baseName}.jpg`);

  // Clone so each branch gets its own pipeline.
  await base.clone().png({ compressionLevel: 9 }).toFile(pngPath);
  await base.clone().jpeg({ quality: 85, mozjpeg: true }).toFile(jpgPath);

  const [pngStat, jpgStat] = await Promise.all([stat(pngPath), stat(jpgPath)]);

  let keptPath;
  let keptSize;
  if (jpgStat.size <= pngStat.size) {
    await unlink(pngPath);
    keptPath = jpgPath;
    keptSize = jpgStat.size;
  } else {
    await unlink(jpgPath);
    keptPath = pngPath;
    keptSize = pngStat.size;
  }

  console.log(
    `  ${fileName}  ->  ${path.basename(keptPath)}  (${WIDTH}x${HEIGHT}, ${formatBytes(keptSize)})`,
  );
}

async function main() {
  let entries;
  try {
    entries = await readdir(INPUT_DIR);
  } catch {
    console.error(`No /input folder found at ${INPUT_DIR}`);
    process.exitCode = 1;
    return;
  }

  const images = entries.filter((f) => INPUT_EXTS.has(path.extname(f).toLowerCase()));

  if (images.length === 0) {
    console.log(`No images found in ${INPUT_DIR}. Drop some in and re-run.`);
    return;
  }

  console.log(`Generating ${WIDTH}x${HEIGHT} social cards from ${images.length} image(s):`);
  for (const fileName of images) {
    try {
      await processImage(fileName);
    } catch (err) {
      console.error(`  ${fileName}  ->  FAILED: ${err.message}`);
      process.exitCode = 1;
    }
  }
  console.log(`Done. Output in ${OUTPUT_DIR}`);
}

main();
