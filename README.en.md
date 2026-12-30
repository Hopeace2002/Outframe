<p align="right"><a href="README.md">中文</a></p>

# Photo Breakout (community fork)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **With thanks to the upstream project**: This project is a derivative of [holynova/photo-breakout](https://github.com/holynova/photo-breakout), originally created by [holynova](https://github.com/holynova) (copyright notice name `holy_nova`). The upstream project is released under the MIT License; this repository keeps the original copyright notice and license text (see [LICENSE](LICENSE)).
>
> This repository is **not** the original author's official release. Upstream project and demo:
> - GitHub: [holynova/photo-breakout](https://github.com/holynova/photo-breakout)
> - Upstream live demo: [xiaosang.cc/photo-breakout](https://xiaosang.cc/photo-breakout/)
>
> If you like this tool, please also give the upstream project a star.

A browser-local tool for cutting out people and pets, arranging breakout grids, processing backgrounds, adding title decorations, and exporting images. Photos never leave your machine and history stays in the current browser.

![Current workbench](assets/readme/current-workbench.png)

## Features

- **On-device segmentation**: people use Google MediaPipe SelfieMulticlass; pets / animals are located with DeepLab-V3 and refined with MagicTouch; switch between **Person / Pet / Person + pet**.
- **Grid layout**: rows and columns from 1–12; line width 0.3–4; frame inset 1–18; the frame margin is off by default and can be enabled with a custom frame color and bottom margin.
- **12 built-in templates + custom presets**: Classic 3×3, Vertical bars 4×1, 2×2 grid, Dense 6×4, Minimal black, Soft shadow, Blurred backdrop, Transparent sticker, Polaroid, Magazine cover, Film frame, and Fine lines; save the current parameters as a custom preset.
- **Line & subject styles**: line color, opacity, solid / dashed / double lines; subject shadow, outline, and glow.
- **Backgrounds**: original, adjustable blur, solid color, and transparent; pair a transparent background with a 1×1 grid to export a sticker of the subject.
- **Title decoration**: add a single-line title or sticker text (up to 40 characters) with color, top / bottom position, and size controls; long text is scaled down automatically and gets a contrast outline based on its brightness; titles are included in exports.
- **Brush touch-up**: keep / erase / undo strokes, plus keyboard refinement with arrow keys and Space.
- **Multi-photo import & history**: import several photos at once, drag-and-drop and paste from the clipboard; history is stored locally in IndexedDB, with switching, removal, and undo removal.
- **Three comparison views**: original comparison; split comparison (drag the divider — original on the left, edited on the right); side-by-side comparison (dialog with the full original on the left and the full edited result on the right).
- **Export**: PNG / JPG / WebP; longest edge 1200 / 1800 / 2400 px (re-rendered from the original photo, never above its native size); original aspect ratio plus 1:1, 3:4, 4:5, 9:16, 4:3, and 16:9 center-cropped ratios; transparent backgrounds are filled white for JPG.
- **Interface**: Chinese / English UI, responsive mobile layout, three-step guide, share card with QR code.

## Screenshots

| Templates & decorations | Side-by-side comparison |
| --- | --- |
| ![Polaroid template and style panel](assets/readme/current-templates.png) | ![Original on the left and edited result on the right](assets/readme/current-side-by-side.png) |

## Enhancements over upstream

Starting from the upstream v1.6.2 codebase, this fork adds:

- 12 style templates, custom presets, frame color and bottom-margin controls
- Line color / opacity / solid / dashed / double styles, plus subject shadow / outline / glow
- Blur / solid / transparent backgrounds and transparent sticker export
- Title / sticker text decorations
- Pet detection (DeepLab-V3 + MagicTouch refinement) and a “Person + pet” mode
- Export format, resolution, and aspect-ratio options; drag-and-drop and paste import
- Split original-vs-edited comparison and a full “original vs edited” side-by-side dialog
- 10 freely licensed test photos (see [test-images/README.md](test-images/README.md))

## Run locally

Requires Node.js 20+ and npm. On Windows, double-click [start-local.cmd](start-local.cmd) in the project root for one-click startup (installs dependencies, builds, and opens http://127.0.0.1:8787/); or run manually:

```bash
npm ci
npm run dev
```

Common commands:

```bash
npm run build        # build into dist/
npm run check        # syntax check + build
npm run deploy:check # build and run a Wrangler deploy dry-run
```

## Deployment

### Cloudflare Workers (default configuration)

[wrangler.jsonc](wrangler.jsonc) publishes `./dist` as a Workers Assets site:

```bash
npx wrangler login
npm run deploy:check
npx wrangler deploy
```

> The current [wrangler.jsonc](wrangler.jsonc) sets `workers_dev` to `false` and defines no `routes`, so a deployment will have no public entry point. Choose one:
>
> 1. Use the Workers subdomain temporarily: add `"workers_dev": true`, then open `https://<project>.<your-subdomain>.workers.dev` after deploying;
> 2. Bind a custom domain:

```jsonc
"routes": [
  { "pattern": "photo.example.com", "custom_domain": true }
]
```

### Other static hosts

`npm run build` produces a complete static site in `dist/`, which can be hosted on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or your own server. Note:

- Serve it over HTTPS (MediaPipe WASM requires a secure context); do not use plain HTTP domains or open it via `file://`.
- Make sure `.mjs` is served as `text/javascript` and `.wasm` as `application/wasm`.
- `dist/` is ignored by `.gitignore`; build it locally or in CI before publishing.
- All asset URLs are relative, so the site works at a domain root or a sub-path.

## Upstream settings to change before deploying

This repository still contains some upstream personal settings. Before publishing to your own domain / repository, review:

- The `canonical` link in [public/index.html](public/index.html) still points to `https://xiaosang.cc/photo-breakout/`.
- The Umami analytics script (`cloud.umami.is`) and `data-website-id` in [public/index.html](public/index.html) belong to the upstream site; replace or remove them.
- [assets/qr.png](assets/qr.png) is the upstream share QR code (copied to `share-qr.png` during build), and [src/share.js](src/share.js) uses `canonical` as the shared link; regenerate or replace it for your own domain.
- Adjust the `name` and `routes` in [wrangler.jsonc](wrangler.jsonc) for your Cloudflare setup.

Run `npm run build` again after changing files in `public/` or `assets/`. If you deploy without changing these settings, analytics and the share QR code will still point to the upstream author's site.

## Privacy & performance

- Photos, masks, and processing all happen in the browser; nothing is uploaded. Edit history lives in the current browser's IndexedDB — clearing site data removes it.
- The MediaPipe person model and runtime load the first time you open one of your own photos (the model is ~16 MB, then comes from browser cache). DeepLab-V3 (~2.8 MB) and MagicTouch (~6.2 MB) load additionally only when pet detection is chosen. Models load only when segmentation is needed, not with the page.
- The current code keeps the upstream Umami page-visit and share-action analytics script; replace or remove it before publishing your own site.

## Tech stack & layout

- Zero frameworks: vanilla HTML / CSS / JavaScript; MediaPipe Tasks Vision (`@mediapipe/tasks-vision` 0.10.32) CPU inference.
- Editing preview work image: longest edge up to 1800 px; segmentation input: up to 512 px; pet refinement: up to 1024 px. Export re-composites from the original image at the requested size.
- Models: Google MediaPipe SelfieMulticlass, DeepLab-V3, and MagicTouch interactive segmentation, Apache 2.0; sources and labels are listed in [public/model/SOURCE.txt](public/model/SOURCE.txt). The MediaPipe runtime is also Apache 2.0.

```
public/index.html            Entry point, guide, share and comparison dialogs
src/app.js                   Editor: grid, background, decorations, brush, history, compare, export
src/segment.js               Person / pet / person+pet segmentation and MagicTouch refinement
src/history.js               Local IndexedDB history
src/share.js                 Share card
src/download.js              Downloads
src/i18n.js                  Chinese / English strings
src/style.css                Base styles
src/workbench.css            Workbench layout and mobile adaptation
public/model/                Self-hosted models and license notes
public/sample/               Sample photo and guide images
scripts/build.mjs            Build script (no bundler; copies into dist/)
test-images/                 10 test photos with license notes
assets/readme/               README screenshots and upstream assets
start-local.cmd              One-click local start for Windows
```

## Test images

[test-images/](test-images/) includes 10 freely licensed photos from Wikimedia Commons covering single people, a 7-person group, cats, dogs, and a person with a dog — useful for testing the person, pet, and group modes. See [test-images/README.md](test-images/README.md) for each image's author, license, and source. Follow the respective licenses before redistributing or using them commercially.

## Upstream & credits

- **Upstream project**: [holynova/photo-breakout](https://github.com/holynova/photo-breakout)
- **Original author**: [holynova](https://github.com/holynova) (copyright notice name `holy_nova`)
- **Upstream live demo**: <https://xiaosang.cc/photo-breakout/> (the original author's site, not deployed from this repository)
- **Upstream license**: MIT License, Copyright (c) 2026 holy_nova — see [LICENSE](LICENSE)
- **Models & runtime**: [Google AI Edge MediaPipe](https://github.com/google-ai-edge/mediapipe), Apache License 2.0; model sources and labels are in [public/model/SOURCE.txt](public/model/SOURCE.txt)
- **Test images**: Wikimedia Commons; authors and licenses are listed in [test-images/README.md](test-images/README.md)
- **Sample photo & upstream README assets**: from the upstream project (the upstream README notes that test photos in its screenshots were generated by ImageGen); some upstream screenshots / assets kept in `assets/readme/` remain the property of the original author.

This repository is a community fork and continues to be released under the MIT License. When redistributing, please keep the original copyright notice in [LICENSE](LICENSE) and credit the upstream project.
