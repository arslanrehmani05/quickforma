// Build guard: fail the deploy if the generated sitemap is shorter than the 565-URL site (for example when the Sanity fetch silently failed).
import fs from 'node:fs';
const xml = fs.readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const n = (xml.match(/<loc>/g) || []).length;
const MIN = 560;
if (n < MIN) { console.error(`[check-sitemap] public/sitemap.xml has ${n} URLs, expected at least ${MIN}. Failing the build instead of publishing a shrunken sitemap.`); process.exit(1); }
console.log(`[check-sitemap] ${n} URLs, ok`);
