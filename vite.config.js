import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LANYARD_CSS_TAG = '<link rel="stylesheet" href="./lanyard-builder/dist/assets/index.css">';
const LANYARD_JS_TAG = '<script type="module" src="./lanyard-builder/dist/lanyard-bundle.js"></script>';

// Copy only runtime-referenced poto/ files into dist/poto/ (skips unused large sources)
const RUNTIME_POTO_FILES = [
  'KTM-RYUTA SILMI MUHAMAD.webp',
  'Back Side ktm.webp',
  'ryu logo white.png',
  'ryu-logo-mark.png',
  'alfurqon-al-islami.webp',
  'majalah-alfurqon.webp',
  'cek-alfurqon.png',
  'Screenshot 2026-03-17 140825.webp',
];

/**
 * Keeps prebuilt lanyard-builder/dist/ and active poto/ runtime assets intact
 * without moving or re-bundling them, while keeping dist/ free of unused media.
 */
function preserveStaticAssets() {
  let isBuild = false;

  return {
    name: 'preserve-static-assets',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!isBuild) return html;
        return html
          .replace(/^\s*<link\s+rel="stylesheet"\s+href="\.?\/?lanyard-builder\/dist\/assets\/index\.css">\s*$/m, '')
          .replace(/^\s*<script\s+type="module"\s+src="\.?\/?lanyard-builder\/dist\/lanyard-bundle\.js"><\/script>\s*$/m, '');
      },
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const potoSrc = path.resolve(__dirname, 'poto');
      const potoDst = path.join(distDir, 'poto');
      fs.mkdirSync(potoDst, { recursive: true });
      for (const file of RUNTIME_POTO_FILES) {
        const from = path.join(potoSrc, file);
        if (fs.existsSync(from)) {
          fs.copyFileSync(from, path.join(potoDst, file));
        }
      }

      const lanyardFrom = path.resolve(__dirname, 'lanyard-builder/dist');
      const lanyardTo = path.join(distDir, 'lanyard-builder/dist');
      if (fs.existsSync(lanyardFrom)) {
        fs.mkdirSync(path.dirname(lanyardTo), { recursive: true });
        fs.cpSync(lanyardFrom, lanyardTo, { recursive: true });
      }

      const distHtmlPath = path.join(distDir, 'index.html');
      if (fs.existsSync(distHtmlPath)) {
        const html = fs.readFileSync(distHtmlPath, 'utf8');
        if (!html.includes('lanyard-bundle.js')) {
          const updated = html.replace(
            '</head>',
            `  ${LANYARD_CSS_TAG}\n  ${LANYARD_JS_TAG}\n</head>`,
          );
          fs.writeFileSync(distHtmlPath, updated, 'utf8');
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: 'public',
  plugins: [preserveStaticAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: true,
    cssMinify: true,
  },
  server: {
    fs: {
      allow: [__dirname],
    },
  },
});
