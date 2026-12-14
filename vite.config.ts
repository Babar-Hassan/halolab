import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import { type ArticleItem, RELATED_ARTICLES, SERVICE_LINKS, STUDIO_LINKS } from './src/data/haloContent.ts';
import { FOOTER_INFO_PATHS } from './src/data/footerLinks.ts';

function articleDocument(template: string, article: ArticleItem) {
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const title = escape(`${article.title} — Halo Lab`);
  const description = escape(article.summary);
  return template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + description)
    .replace('property="og:type" content="website"', 'property="og:type" content="article"');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Native links must also work on static hosts without an SPA rewrite.
      {
        name: 'navigation-page-entries',
        apply: 'build',
        enforce: 'post',
        generateBundle(_, bundle) {
          const index = bundle['index.html'];
          if (index?.type !== 'asset') return;
          const routes = [
            ...SERVICE_LINKS, ...STUDIO_LINKS, ...RELATED_ARTICLES,
            ...Object.values(FOOTER_INFO_PATHS).map(href => ({ href })),
            { href: '/projects' }, { href: '/contacts' }, { href: '/login' }, { href: '/signup' },
          ];
          const template = typeof index.source === 'string' ? index.source : new TextDecoder().decode(index.source);
          for (const route of routes) {
            this.emitFile({
              type: 'asset',
              fileName: `${route.href.slice(1)}/index.html`,
              source: 'summary' in route ? articleDocument(template, route) : template,
            });
          }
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
      proxy: { '/api': 'http://127.0.0.1:3001' },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
