# Social Card Generator

Generates Open Graph / Twitter Card preview images (exactly **1200 x 630**) for
pages on https://www.iconagility.com.

Each source image is resized to **cover** 1200x630 and center-cropped — aspect
ratio is preserved, so there's no stretching or distortion. Each card is produced
as both PNG and JPG, and you keep whichever is **smaller**.

There are two ways to use it:

## A) Website (no install) — runs in your browser

Open `index.html` (or the deployed GitHub Pages URL). Drag an image in, rename it
after the page, and click Download. All processing happens locally in the browser —
nothing is uploaded. This is the easy path and what's deployed to GitHub Pages.

## B) Node CLI (batch)

For processing a folder of images at once. Uses `sharp`. See below.

## Setup (once)

```bash
npm install
```

## Usage

1. Drop your AI-generated source image(s) into the `input/` folder.
2. **Name each file after the page** it's for — the output keeps that name.
   - `input/home.png`     -> `output/home.jpg` (or `home.png`)
   - `input/about.png`    -> `output/about.jpg`
   - `input/services.png` -> `output/services.jpg`
3. Run:

   ```bash
   npm run cards
   ```

The console prints the final filename and size for each card, e.g.:

```
  home.png  ->  home.jpg  (1200x630, 142.3 KB)
```

## Notes

- Supported input types: PNG, JPG/JPEG, WebP, TIFF, GIF, AVIF.
- For best results, give source images that are at least 1200x630 (larger is fine —
  they're cropped down). Anything smaller will be upscaled to fit.
- Re-running overwrites previous output for the same page name.
- Reference the resulting image with absolute URLs in your meta tags, e.g.
  `<meta property="og:image" content="https://www.iconagility.com/og/home.jpg">`.
