// Builds ./join-site: the join form on its own, for join.gooffduty.in (deployed with wrangler.join.jsonc).
import { cpSync, mkdirSync, rmSync } from 'node:fs';
const out = new URL('../join-site/', import.meta.url);
const from = new URL('../public/', import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(new URL('join.html', from), new URL('index.html', out));
for (const file of ['style.css', 'join.css', 'community.js', 'join-page.js', 'logo-mark-96.png', 'logo.webp', 'hero-5.webp', 'hero-5-m.webp', 'mountain.webp', 'join-bg.webp'])
  cpSync(new URL(file, from), new URL(file, out));
console.log('join-site built');
