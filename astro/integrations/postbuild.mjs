// Post-build step for the Astro output (never touches public/ or the legacy build).
//  1. Removes the copied Netlify `_redirects` file (`/* /index.html 200`): the Astro site has real pages and a real 404.
//  2. Optional, OFF by default: ASTRO_SWAP_SITEMAP=1 publishes the sitemap index candidate as /sitemap.xml and points robots.txt at it,
//     inside the build output only. This is the "sitemap swap" prepared for cutover; the protected public/sitemap.xml is not modified.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export default function postbuild() {
  return {
    name: 'quickforma-postbuild',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const redirects = path.join(out, '_redirects');
        if (fs.existsSync(redirects)) { fs.rmSync(redirects); logger.info('removed legacy _redirects (SPA catch-all) from the output'); }
        if (process.env.ASTRO_SWAP_SITEMAP === '1') {
          const idx = path.join(out, 'sitemaps/index-candidate.xml');
          if (!fs.existsSync(idx)) throw new Error('ASTRO_SWAP_SITEMAP=1 but sitemaps/index-candidate.xml was not built');
          fs.copyFileSync(idx, path.join(out, 'sitemap.xml'));
          const robots = path.join(out, 'robots.txt');
          const txt = fs.existsSync(robots) ? fs.readFileSync(robots, 'utf8') : 'User-agent: *\nAllow: /\n';
          fs.writeFileSync(robots, txt.replace(/^Sitemap:.*$/gm, '').trimEnd() + '\n\nSitemap: https://www.quickforma.com/sitemap.xml\n');
          logger.info('sitemap swap applied in the build output: /sitemap.xml is now the sitemap index');
        }
      },
    },
  };
}
