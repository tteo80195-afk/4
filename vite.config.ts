import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Po surinkimo sukuria sw.js su tiksliu failų sąrašu: programa veikia be interneto. */
function beInterneto(): Plugin {
  return {
    name: 'be-interneto',
    apply: 'build',
    generateBundle(_, rinkinys) {
      const viesi: string[] = [];
      const eiti = (d: string) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) eiti(p);
          else viesi.push(relative('public', p).replaceAll('\\', '/'));
        }
      };
      eiti('public');
      const failai = ['./', ...new Set([...Object.keys(rinkinys), ...viesi])].filter((f) => f !== 'index.html' && !f.endsWith('.map'));
      const h = createHash('sha256');
      for (const [n, f] of Object.entries(rinkinys)) h.update(n).update(f.type === 'chunk' ? f.code : f.source);
      for (const f of viesi) h.update(f).update(readFileSync(join('public', f)));
      const sw = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSIJA__', h.digest('hex').slice(0, 12))
        .replace('__FAILAI__', JSON.stringify(failai));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
    },
  };
}

export default defineConfig({
  base: './',
  // jsPDF šių dalių prašo tik HTML ir SVG piešimui, kurio nenaudojame.
  resolve: { alias: Object.fromEntries(['html2canvas', 'dompurify', 'canvg'].map((m) => [m, new URL('./src/ataskaita/nenaudojama.ts', import.meta.url).pathname])) },
  plugins: [preact({ prefreshEnabled: false, devToolsEnabled: false }), beInterneto()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  test: { include: ['testai/**/*.test.ts'], setupFiles: ['testai/data.ts'] },
} as never);
