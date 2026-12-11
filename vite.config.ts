import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const base =
    process.env.VITE_BASE_PATH ||
    (process.env.GITHUB_ACTIONS === 'true' ? '/Desi-Quoridor/' : '/');
  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'serve-public-subpages-dev',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawUrl = req.url || '/';
            const pathname = rawUrl.split('?')[0] || '/';
            const stripped = pathname.startsWith('/Desi-Quoridor/')
              ? pathname.slice('/Desi-Quoridor'.length)
              : pathname;
            const trimmed = stripped.replace(/^\/+|\/+$/g, '');
            if (!trimmed || trimmed.includes('..') || trimmed.includes('.')) {
              next();
              return;
            }
            const candidate = path.resolve(__dirname, 'public', trimmed, 'index.html');
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              if (!pathname.endsWith('/')) {
                const queryIdx = rawUrl.indexOf('?');
                const queryPart = queryIdx >= 0 ? rawUrl.slice(queryIdx) : '';
                res.statusCode = 301;
                res.setHeader('Location', `${pathname}/${queryPart}`);
                res.end();
                return;
              }
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(fs.readFileSync(candidate, 'utf-8'));
              return;
            }
            next();
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
